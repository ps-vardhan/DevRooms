import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, test } from 'node:test';
import express from 'express';
import jwt from 'jsonwebtoken';
import { getProgressiveLoginDelay, loginIpEmailLimiter, progressiveLoginDelay } from './middleware/authRateLimit.js';
import { createRoomAuthenticator } from './hocuspocusAuth.js';
import {
    isAllowedOrigin,
    isTokenVersionCurrent,
    verifyAndConsumeWebSocketTicket
} from './security.js';

const originalJwtSecret = process.env.JWT_SECRET;
const originalClientOrigins = process.env.CLIENT_ORIGINS;
const testSecret = 'test-secret-with-at-least-thirty-two-bytes';

process.env.JWT_SECRET = testSecret;
process.env.CLIENT_ORIGINS = 'https://devrooms.example, http://localhost:5173';

after(() => {
    if (originalJwtSecret === undefined) {
        delete process.env.JWT_SECRET;
    } else {
        process.env.JWT_SECRET = originalJwtSecret;
    }
    if (originalClientOrigins === undefined) {
        delete process.env.CLIENT_ORIGINS;
    } else {
        process.env.CLIENT_ORIGINS = originalClientOrigins;
    }
});

const createTicket = (claims = {}, options = {}) => jwt.sign({
    type: 'websocket',
    roomId: 'room-1',
    role: 'student',
    tokenVersion: 0,
    ...claims
}, testSecret, {
    algorithm: 'HS256',
    subject: 'user-1',
    jwtid: randomUUID(),
    expiresIn: '45s',
    ...options
});

test('requires a ticket scoped to the requested room and rejects reuse', () => {
    const usedTickets = new Map();
    const ticket = createTicket();

    assert.throws(() => verifyAndConsumeWebSocketTicket(undefined, 'room-1', usedTickets));
    assert.throws(() => verifyAndConsumeWebSocketTicket(ticket, 'room-2', usedTickets));
    assert.equal(verifyAndConsumeWebSocketTicket(ticket, 'room-1', usedTickets).userId, 'user-1');
    assert.throws(() => verifyAndConsumeWebSocketTicket(ticket, 'room-1', usedTickets));
});

test('rejects expired WebSocket tickets', () => {
    const ticket = createTicket({}, { expiresIn: '1s' });
    assert.throws(() => verifyAndConsumeWebSocketTicket(
        ticket,
        'room-1',
        new Map(),
        Date.now() + 2000
    ));
});

test('only allows configured origins', () => {
    assert.equal(isAllowedOrigin('https://devrooms.example'), true);
    assert.equal(isAllowedOrigin('https://attacker.example'), false);
    assert.equal(isAllowedOrigin(undefined), false);
});

test('invalidates tokens when the user token version changes', () => {
    assert.equal(isTokenVersionCurrent(0, 0), true);
    assert.equal(isTokenVersionCurrent(0, 1), false);
    assert.equal(isTokenVersionCurrent(undefined, 0), true);
});

test('authenticates room tickets and configures Hocuspocus read-only access', async () => {
    const user = { _id: 'student-1', tokenVersion: 0 };
    const room = {
        hostId: { toString: () => 'host-1' },
        status: 'active',
        participants: [{ userId: { toString: () => user._id } }]
    };
    const RoomModel = { findOne: async () => room };
    const UserModel = {
        findById: () => ({ select: async () => user })
    };
    const usedTickets = new Map();
    const peerMetadata = new WeakMap();
    const peer = { close() { assert.fail('Valid authentication should not close the socket.'); } };
    const authenticate = createRoomAuthenticator({
        usedTickets,
        peerMetadata,
        RoomModel,
        UserModel
    });
    const connectionConfig = { readOnly: false };

    const context = await authenticate({
        token: createTicket(),
        documentName: 'room-room-1-shared',
        connectionConfig,
        context: { peer }
    });

    assert.equal(context.role, 'student');
    assert.equal(connectionConfig.readOnly, true);
    assert.equal(peerMetadata.get(peer).roomId, 'room-1');
});

test('rejects a ticket for a different Hocuspocus document and closes its socket', async () => {
    let closeCode;
    const peer = { close(code) { closeCode = code; } };
    const authenticate = createRoomAuthenticator({
        usedTickets: new Map(),
        peerMetadata: new WeakMap(),
        RoomModel: { findOne: async () => null },
        UserModel: { findById: () => ({ select: async () => null }) }
    });

    await assert.rejects(authenticate({
        token: createTicket(),
        documentName: 'room-room-2-shared',
        connectionConfig: { readOnly: false },
        context: { peer }
    }));
    assert.equal(closeCode, 1008);
});

test('fails closed when the room lookup errors', async () => {
    let closeCode;
    const authenticate = createRoomAuthenticator({
        usedTickets: new Map(),
        peerMetadata: new WeakMap(),
        RoomModel: { findOne: async () => { throw new Error('database unavailable'); } },
        UserModel: { findById: () => ({ select: async () => null }) }
    });

    await assert.rejects(authenticate({
        token: createTicket(),
        documentName: 'room-room-1-shared',
        connectionConfig: { readOnly: false },
        context: { peer: { close(code) { closeCode = code; } } }
    }), /Unable to verify room access/);
    assert.equal(closeCode, 1008);
});

test('progressively delays failed logins for an email across source IPs', async (t) => {
    const app = express();
    app.set('trust proxy', 1);
    app.use(express.json());
    app.post('/login', loginIpEmailLimiter, progressiveLoginDelay, (_req, res) => {
        res.status(401).json({ message: 'Invalid credentials!' });
    });

    const server = app.listen(0);
    t.after(() => new Promise((resolve) => {
        server.close(resolve);
        server.closeAllConnections();
    }));
    await new Promise((resolve) => server.once('listening', resolve));

    const emailId = `throttle-${randomUUID()}@example.test`;
    for (let attempt = 1; attempt <= 5; attempt += 1) {
        const response = await fetch(`http://127.0.0.1:${server.address().port}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Forwarded-For': `198.51.100.${attempt}`
            },
            body: JSON.stringify({ emailId })
        });
        assert.equal(response.status, 401);
    }

    const startedAt = Date.now();
    const response = await fetch(`http://127.0.0.1:${server.address().port}/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-Forwarded-For': '198.51.100.6'
        },
        body: JSON.stringify({ emailId })
    });
    assert.equal(response.status, 401);
    assert.ok(Date.now() - startedAt >= getProgressiveLoginDelay(5));
});
