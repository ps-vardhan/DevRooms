import { Hocuspocus } from '@hocuspocus/server';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import crossws from 'crossws/adapters/node';
import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import http from 'http';
import mongoose from 'mongoose';
import net from 'net';
import { Server as SocketIOServer } from 'socket.io';
import * as Y from 'yjs';
import { attachMediasoupSocket } from './mediasoup.js';
import { createRoomAuthenticator } from './hocuspocusAuth.js';
import { loginIpEmailLimiter, progressiveLoginDelay, signupLimiter } from './middleware/authRateLimit.js';
import Room from './models/Room.js';
import { isCanvasWriter } from './permissions.js';
import { authRouter } from './routes/auth.js';
import roomsRouter from './routes/rooms.js';
import { getAllowedOrigins, isAllowedOrigin } from './security.js';

dotenv.config();

if (!process.env.JWT_SECRET || Buffer.byteLength(process.env.JWT_SECRET, 'utf8') < 32) {
    console.error("FATAL ERROR: JWT_SECRET must contain at least 32 bytes of random data.");
    process.exit(1);
}

if (!process.env.MONGODB_URI) {
    console.error("FATAL ERROR: MONGODB_URI is not defined in environment variables. Strict singular connection enforced.");
    process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 5000;
const trustProxyHops = Number(process.env.TRUST_PROXY_HOPS || 0);
if (!Number.isInteger(trustProxyHops) || trustProxyHops < 0) {
    console.error("FATAL ERROR: TRUST_PROXY_HOPS must be a non-negative integer.");
    process.exit(1);
}
app.set('trust proxy', trustProxyHops);
const allowedOrigins = getAllowedOrigins();

const server = http.createServer(app);

app.use(cors({
    origin: [...allowedOrigins],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

const csrfCheck = (req, res, next) => {
    const stateChangingMethods = ['POST', 'PUT', 'DELETE'];
    if (stateChangingMethods.includes(req.method)) {
        const origin = req.headers.origin;
        const referer = req.headers.referer;
        let isValid;
        if (origin) {
            isValid = isAllowedOrigin(origin);
        } else if (referer) {
            try {
                const refererUrl = new URL(referer);
                isValid = isAllowedOrigin(refererUrl.origin);
            } catch {
                isValid = false;
            }
        } else {
            return res.status(403).json({ message: "CSRF check failed: Missing Origin or Referer header." });
        }

        if (!isValid) {
            return res.status(403).json({ message: "CSRF check failed: Origin or Referer not allowed." });
        }
    }
    next();
};

app.use(csrfCheck);
app.use(express.json());
app.use(cookieParser());

app.use('/api/login', loginIpEmailLimiter, progressiveLoginDelay);
app.use('/api/signup', signupLimiter);

app.use('/api', authRouter);
app.use('/api/rooms', roomsRouter);

app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'OK', message: 'Auth server running' });
});

const roomTerminationTimers = new Map();
const usedTickets = new Map();
const roomSnapshots = new Map();
const activePeers = new Set();
const peerMetadata = new WeakMap();
const clientConnections = new WeakMap();

const hasActiveRoomPeer = (roomId, excludedPeer) =>
    [...activePeers].some((peer) =>
        peer !== excludedPeer && peerMetadata.get(peer)?.roomId === roomId
    );

const clearRoomTerminationTimer = (roomId) => {
    const timer = roomTerminationTimers.get(roomId);
    if (timer) {
        clearTimeout(timer);
        roomTerminationTimers.delete(roomId);
    }
};

const startRoomTerminationTimer = (roomId) => {
    if (roomTerminationTimers.has(roomId)) return;

    console.log(`Room ${roomId} has 0 users. Starting 3-minute termination timer.`);
    const timer = setTimeout(async () => {
        try {
            if (hasActiveRoomPeer(roomId)) return;

            const room = await Room.findOne({ roomId, isDeleted: { $ne: true } });
            if (room && room.status !== 'finished') {
                room.status = 'finished';
                room.sessionArtifacts = extractSessionArtifacts(roomId, room.problem);
                await room.save();
                console.log(`Room ${roomId} automatically terminated after 3 minutes of inactivity.`);
                global.terminateRoomSockets(roomId);
            }
        } catch (err) {
            console.error(`Error automatically terminating room ${roomId}:`, err);
        } finally {
            if (roomTerminationTimers.get(roomId) === timer) {
                roomTerminationTimers.delete(roomId);
            }
        }
    }, 3 * 60 * 1000);
    roomTerminationTimers.set(roomId, timer);
};

const extractSessionArtifacts = (roomId, fallbackProblem = '') => {
    const documentName = `room-${roomId}-shared`;
    const snapshot = roomSnapshots.get(documentName);
    if (!snapshot) {
        return {
            problemDescription: fallbackProblem,
            code: '',
            canvas: '',
            savedAt: new Date()
        };
    }

    const ydoc = new Y.Doc();
    Y.applyUpdate(ydoc, snapshot);

    const descMap = ydoc.getMap('description-data');
    const problemDescription =
        descMap.get('problemDescription') || descMap.get('content') ||
        descMap.get('problem') || fallbackProblem;

    const codeText = ydoc.getText('monaco').toString();

    const tldrawMap = ydoc.getMap('tldraw-store');
    const canvas = JSON.stringify(Object.fromEntries(tldrawMap.entries()));

    return {
        problemDescription,
        code: codeText,
        canvas,
        savedAt: new Date()
    };
};

const hocuspocus = new Hocuspocus({
    timeout: 60 * 1000,
    authenticationTimeout: 60 * 1000,
    maxUnauthenticatedQueueSize: 5 * 1024 * 1024,
    maxUnauthenticatedQueueMessages: 1000,
    maxPendingDocuments: 100,
    async onLoadDocument({ documentName, document }) {
        const snapshot = roomSnapshots.get(documentName);
        if (snapshot) {
            Y.applyUpdate(document, snapshot);
        } else {
            roomSnapshots.set(documentName, Y.encodeStateAsUpdate(document));
        }
    },
    async onStoreDocument({ documentName, document }) {
        roomSnapshots.set(documentName, Y.encodeStateAsUpdate(document));
    },
    async onChange({ documentName, document, update, context }) {
        const match = documentName.match(/^room-([a-zA-Z0-9-]+)-shared$/);
        if (!match) return;
        const roomId = match[1];
        const changed = new Y.Doc();
        Y.applyUpdate(changed, update);
        const touchedMaps = Object.keys(changed.share);
        if (touchedMaps.length === 0) return;

        const role = context?.role;
        const userId = context?.userId;
        const isTeacher = role === 'teacher' || role === 'host';
        const canDraw = isTeacher || isCanvasWriter(roomId, userId, role);
        let unauthorized = false;

        if (touchedMaps.includes('description-data') && !isTeacher) {
            unauthorized = true;
        }
        if (touchedMaps.includes('tldraw-store') && !canDraw) {
            unauthorized = true;
        }


        if (unauthorized) {
            const snapshot = roomSnapshots.get(documentName);
            if (snapshot) {
                const recovery = new Y.Doc();
                Y.applyUpdate(recovery, snapshot);
                document.transact(() => {
                    for (const mapName of ['description-data', 'tldraw-store']) {
                        if (!touchedMaps.includes(mapName)) continue;
                        const source = recovery.getMap(mapName);
                        const target = document.getMap(mapName);
                        for (const key of Array.from(target.keys())) target.delete(key);
                        for (const [key, value] of source.entries()) target.set(key, value);
                    }
                }, 'permission-recovery');
            }
        } else {
            roomSnapshots.set(documentName, Y.encodeStateAsUpdate(document));
        }
    },
    onAuthenticate: createRoomAuthenticator({
        usedTickets,
        peerMetadata,
        onRoomAuthenticated: clearRoomTerminationTimer
    })
});

const websocketAdapter = crossws({
    hooks: {
        open(peer) {
            activePeers.add(peer);
            const clientConnection = hocuspocus.handleConnection(
                peer.websocket,
                peer.request,
                { peer }
            );
            clientConnections.set(peer, clientConnection);
            peer.websocket.on?.('pong', () => clientConnection.touch());
        },
        message(peer, message) {
            clientConnections.get(peer)?.handleMessage(message.uint8Array());
        },
        close(peer, event) {
            clientConnections.get(peer)?.handleClose({
                code: event.code,
                reason: event.reason
            });
            clientConnections.delete(peer);
            const metadata = peerMetadata.get(peer);
            peerMetadata.delete(peer);
            activePeers.delete(peer);

            if (metadata && !hasActiveRoomPeer(metadata.roomId)) {
                startRoomTerminationTimer(metadata.roomId);
            }
        },
        error(peer, error) {
            console.error(`Hocuspocus WebSocket error for peer ${peer.id}:`, error);
        }
    }
});

global.terminateRoomSockets = async (roomId) => {
    console.log(`Closing Hocuspocus connections for room ${roomId}.`);
    let canDiscardSnapshot = true;
    try {
        const room = await Room.findOne({ roomId, isDeleted: { $ne: true } });
        if (room && room.status === 'finished' && !room.sessionArtifacts?.savedAt) {
            room.sessionArtifacts = extractSessionArtifacts(roomId, room.problem);
            await room.save();
        }
    } catch (err) {
        console.error(`Failed to persist artifacts while closing room ${roomId}:`, err);
        canDiscardSnapshot = false;
    }

    for (const peer of activePeers) {
        if (peerMetadata.get(peer)?.roomId === roomId) {
            peer.close(1000, 'Room finished');
        }
    }
    if (canDiscardSnapshot) {
        roomSnapshots.delete(`room-${roomId}-shared`);
    }
    clearRoomTerminationTimer(roomId);
};

global.terminateUserSockets = (userId) => {
    for (const peer of activePeers) {
        if (peerMetadata.get(peer)?.userId === userId.toString()) {
            peer.close(1000, 'Session revoked');
        }
    }
};

global.kickUserFromRoom = (roomId, userId) => {
    for (const peer of activePeers) {
        const metadata = peerMetadata.get(peer);
        if (metadata?.roomId === roomId && metadata.userId === userId.toString()) {
            peer.close(4001, 'You were removed from this room');
        }
    }
};

const rejectUpgrade = (socket, statusCode, statusText) => {
    if (!socket.destroyed) {
        socket.end(`HTTP/1.1 ${statusCode} ${statusText}\r\nConnection: close\r\n\r\n`);
    }
};

server.on('upgrade', (request, socket, head) => {
    let url;
    try {
        url = new URL(request.url, `http:
    } catch {
        return rejectUpgrade(socket, 400, 'Bad Request');
    }

    if (!isAllowedOrigin(request.headers.origin)) {
        return rejectUpgrade(socket, 403, 'Forbidden');
    }

    if (url.pathname !== '/yjs') {
        return rejectUpgrade(socket, 404, 'Not Found');
    }

    websocketAdapter.handleUpgrade(request, socket, head).catch((err) => {
        console.error("Hocuspocus WebSocket upgrade failed:", err);
        rejectUpgrade(socket, 503, 'Service Unavailable');
    });
});

const io = new SocketIOServer(server, {
    cors: {
        origin: ['http:
        credentials: true,
    },
});
attachMediasoupSocket(io);

const findAvailablePort = (startPort) => {
    return new Promise((resolve, reject) => {
        const testServer = net.createServer();
        testServer.unref();
        testServer.on('error', (err) => {
            if (err.code === 'EADDRINUSE') {
                resolve(findAvailablePort(startPort + 1));
            } else {
                reject(err);
            }
        });
        testServer.listen(startPort, () => {
            const { port } = testServer.address();
            testServer.close(() => {
                resolve(port);
            });
        });
    });
};

const mongoURI = process.env.MONGODB_URI;

console.log('Attempting to connect to MongoDB.');

mongoose.connect(mongoURI)
    .then(async () => {
        console.log('Successfully connected to MongoDB.');
        const startPort = parseInt(PORT, 10) || 5000;
        const availablePort = await findAvailablePort(startPort);
        server.listen(availablePort, () => {
            console.log(`Server is running on dynamic port ${availablePort}`);

            fetch('http:
                .then((res) => {
                    if (res.ok) {
                        console.log('[Runner] Local DevRooms Runner is ready (port 4000).');
                    } else {
                        console.warn(`[Runner] Local DevRooms Runner responded with status ${res.status} (port 4000).`);
                    }
                })
                .catch(() => {
                    console.warn('[Runner] Local DevRooms Runner is offline (port 4000).');
                });

            const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;
            const cleanupEndedRooms = async () => {
                try {
                    const cutoff = new Date(Date.now() - THREE_DAYS_MS);
                    const roomsToClean = await Room.find(
                        { status: 'finished', isDeleted: { $ne: true }, updatedAt: { $lt: cutoff }, pdfPath: { $ne: null } },
                        { pdfPath: 1 }
                    ).lean();

                    await Promise.all(
                        roomsToClean
                            .filter((r) => r.pdfPath)
                            .map((r) => fs.promises.unlink(r.pdfPath).catch(() => {}))
                    );

                    const result = await Room.updateMany(
                        { status: 'finished', isDeleted: { $ne: true }, updatedAt: { $lt: cutoff } },
                        { $set: { isDeleted: true, problem: '' }, $unset: { sessionArtifacts: 1, pdfPath: 1 } }
                    );
                    if (result.modifiedCount > 0) {
                        console.log(`[Cleanup] Cleaned ${result.modifiedCount} ended room(s) older than 3 days.`);
                    }
                } catch (err) {
                    console.error('[Cleanup] Failed to clean ended rooms:', err.message);
                }
            };
            cleanupEndedRooms();
            setInterval(cleanupEndedRooms, 6 * 60 * 60 * 1000);
        });
    })
    .catch((err) => {
        console.error('MongoDB connection error:', err.name);
        console.error('Process exiting due to MongoDB connection failure (fallback disabled).');
        process.exit(1);
    });
