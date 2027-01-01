import { GoogleGenAI } from '@google/genai';
import bcrypt from 'bcrypt';
import crypto from 'crypto';
import express from 'express';
import fs from 'fs';
import jwt from 'jsonwebtoken';
import path from 'path';
import { z } from 'zod';
import { requireRoomHost, userAuth } from '../middleware/auth.js';
import Room from '../models/Room.js';
import { canPerform, canvasWriters, kickedUsers } from '../permissions.js';

const roomsRouter = express.Router();

const roomCreateSchema = z.object({
    name: z
        .string()
        .trim()
        .min(5, { message: "Name should be minimum 5 chars." }),
    password: z
        .string()
        .trim()
        .min(4, { message: "Password must be 4 chars." })
        .optional()
        .or(z.literal(''))
});

roomsRouter.post('/', userAuth, async (req, res) => {
    try {
        const validation = roomCreateSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                message: validation.error.issues[0]?.message || "Invalid Details!"
            });
        }

        const { name, password } = validation.data;
        const roomId = crypto.randomUUID();
        const hashedPassword = password ? await bcrypt.hash(password, 10) : null;

        const room = new Room({
            roomId,
            name,
            password: hashedPassword,
            hostId: req.user._id,
            participants: [{ userId: req.user._id, role: 'teacher' }],
            allowStudentCanvas: false,
            status: 'waiting',
            sessionMetadata: {
                language: 'java'
            }
        });

        const savedRoom = await room.save();
        const roomObj = savedRoom.toObject();
        delete roomObj.password;

        res.status(201).json({
            message: "Room Created",
            data: {
                ...roomObj,
                isPasswordProtected: Boolean(hashedPassword)
            }
        });
    } catch (err) {
        res.status(500).json({ message: "Error creating room", error: err.message });
    }
});

roomsRouter.get('/', userAuth, async (req, res) => {
    try {
        const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
        const rooms = await Room.find({
            isDeleted: { $ne: true },
            $or: [
                { status: { $ne: 'finished' } },
                { updatedAt: { $gte: threeDaysAgo } },
            ],
        })
            .select('+password')
            .populate('hostId', 'name firstName lastName displayName avatarUrl')
            .sort({ createdAt: -1 });

        const formattedRooms = rooms.map((room) => {
            const obj = room.toObject();
            const isPasswordProtected = Boolean(obj.password);
            delete obj.password;
            delete obj.sessionArtifacts;
            if (obj.hostId && !obj.hostId.name && (obj.hostId.firstName || obj.hostId.lastName)) {
                obj.hostId.name = [obj.hostId.firstName, obj.hostId.lastName].filter(Boolean).join(' ');
            }
            return { ...obj, isPasswordProtected };
        });

        return res.status(200).json({ data: formattedRooms });
    } catch (err) {
        res.status(500).json({ message: "Error fetching rooms", error: err.message });
    }
});

roomsRouter.post('/:roomId/ticket', userAuth, async (req, res) => {
    try {
        const { roomId } = req.params;
        const { password } = req.body || {};

        const room = await Room.findOne({ roomId, isDeleted: { $ne: true } }).select('+password');

        if (!room) {
            return res.status(404).json({ message: "Room not found." });
        }
        if (room.status === 'finished') {
            return res.status(409).json({ message: "This room has Ended." });
        }

        const userIdStr = req.user._id.toString();
        const isTeacher = room.hostId.toString() === userIdStr;

        const isKickedInDB = [...(room.kickedUsers || []), ...(room.kickedUserIds || [])]
            .some((id) => id.toString() === userIdStr);
        if (isKickedInDB || kickedUsers.get(roomId)?.has(userIdStr)) {
            return res.status(403).json({ message: "You were removed." });
        }

        if (!isTeacher && room.password) {
            if (!password || !(await bcrypt.compare(password, room.password))) {
                return res.status(401).json({ message: "Incorrect room password." });
            }
        }

        const role = isTeacher ? 'teacher' : 'student';
        const participant = room.participants.find(
            (entry) => entry.userId.toString() === userIdStr
        );
        if (participant) {
            participant.role = role;
            participant.joinedAt = new Date();
        } else {
            room.participants.push({ userId: req.user._id, role });
        }

        if (!canvasWriters.has(roomId)) {
            canvasWriters.set(roomId, new Set([room.hostId.toString()]));
        }
        if (isTeacher || room.allowStudentCanvas) {
            canvasWriters.get(roomId).add(userIdStr);
        }
        await room.save();

        const secret = process.env.JWT_SECRET;
        if (!secret) {
            throw new Error("JWT_SECRET env variable not defined.");
        }

        const ticket = jwt.sign(
            {
                type: 'websocket',
                roomId,
                role,
                tokenVersion: req.user.tokenVersion
            },
            secret,
            {
                algorithm: 'HS256',
                subject: req.user._id.toString(),
                jwtid: crypto.randomUUID(),
                expiresIn: '45s'
            }
        );

        return res.status(200).json({ ticket, expiresIn: 45, role });
    } catch (err) {
        console.error("WebSocket ticket issuance failed:", err);
        return res.status(500).json({ message: "Unable to join room." });
    }
});

roomsRouter.get('/:roomId', userAuth, async (req, res) => {
    try {
        const { roomId } = req.params;
        const room = await Room.findOne({ roomId })
            .select('+password')
            .populate('hostId', 'name firstName lastName emailId displayName avatarUrl')
            .populate('participants.userId', 'name firstName lastName displayName avatarUrl');

        if (!room || room.isDeleted) {
            return res.status(404).json({ message: "Room not found." });
        }

        const userIdStr = req.user._id.toString();
        const isTeacher = room.hostId._id.toString() === userIdStr;
        const role = isTeacher ? 'teacher' : 'student';


        if (!canvasWriters.has(room.roomId)) {
            canvasWriters.set(room.roomId, new Set(
                [room.hostId._id.toString()]));
        }

        res.status(200).json({
            message: "Room Fetched",
            data: {
                roomId: room.roomId,
                name: room.name,
                problem: room.problem,
                status: room.status,
                isPasswordProtected: Boolean(room.password),
                allowStudentCanvas: room.allowStudentCanvas,
                participantCount: room.participantCount,
                participants: room.participants,
                host: {
                    _id: room.hostId._id,
                    name: room.hostId.name || [room.hostId.firstName, room.hostId.lastName]
                        .filter(Boolean).join(' '),
                    displayName: room.hostId.displayName || room.hostId.name,
                    avatarUrl: room.hostId.avatarUrl || ''
                },
                sessionMetadata: room.sessionMetadata || { language: 'java' },
                isTeacher,
                isHost: isTeacher,
                role,
                canvasWriters: Array.from(canvasWriters.get(room.roomId) || [])
            }
        });
    } catch (err) {
        res.status(500).json({ message: "Error fetching details", error: err.message });
    }
});

roomsRouter.post('/:roomId/problem', userAuth, requireRoomHost(), async (req, res) => {
    try {
        const { problem } = req.body;

        if (problem === undefined) {
            return res.status(400).json({ message: "Problem Description required." });
        }

        const room = req.room;
        room.problem = problem;
        room.status = 'active';
        await room.save();

        res.status(200).json({
            message: "Problem pushed successfully!",
            data: {
                roomId: room.roomId,
                problem: room.problem,
                status: room.status
            }
        });
    } catch (err) {
        return res.status(500).json({ message: "Error updating problem", error: err.message });
    }
});

roomsRouter.post('/:roomId/kick/:targetUserId', userAuth, requireRoomHost(), async (req, res) => {
    try {
        const { targetUserId } = req.params;
        if (targetUserId === req.user._id.toString()) {
            return res.status(400).json({ message: "You cannot remove yourself." });
        }
        if (!canPerform('host', 'KICK_USER') && !canPerform('teacher', 'KICK_USER')) {
            return res.status(403).json({ message: "Unauthorized action." });
        }

        const room = req.room;
        room.participants = room.participants.filter(
            (participant) => participant.userId.toString() !== targetUserId
        );

        if (![...(room.kickedUsers || []), ...(room.kickedUserIds || [])]
            .some((id) => id.toString() === targetUserId)) {
            room.kickedUsers.push(targetUserId);
        }
        await room.save();

        if (!kickedUsers.has(room.roomId)) kickedUsers.set(room.roomId, new Set());
        kickedUsers.get(room.roomId).add(targetUserId);
        canvasWriters.get(room.roomId)?.delete(targetUserId);

        if (global.kickUserFromRoom) {
            global.kickUserFromRoom(room.roomId, targetUserId);
        }
        return res.status(200).json({ message: "Participant removed.", targetUserId });
    } catch (err) {
        console.error("Kick participant failed:", err);
        return res.status(500).json({ message: "Unable to remove participant." });
    }
});

roomsRouter.post('/:roomId/canvas/toggle', userAuth, requireRoomHost(), async (req, res) => {
    try {
        const room = req.room;
        room.allowStudentCanvas = !room.allowStudentCanvas;
        await room.save();
        const writers = new Set([room.hostId.toString()]);
        if (room.allowStudentCanvas) {
            room.participants.forEach((p) => writers.add(p.userId.toString()));
        }
        canvasWriters.set(room.roomId, writers);
        return res.status(200).json({
            allowStudentCanvas: room.allowStudentCanvas,
            canvasWriters: Array.from(writers)
        });
    } catch (err) {
        console.error("Canvas toggle failed:", err);
        return res.status(500).json({ message: "Unable to update canvas permissions." });
    }
});

roomsRouter.post('/:roomId/leave', userAuth, async (req, res) => {
    try {
        const { roomId } = req.params;
        const room = await Room.findOne({ roomId });
        if (!room || room.isDeleted) {
            return res.status(404).json({ message: "Room not found." });
        }
        const userIdStr = req.user._id.toString();
        if (room.hostId.toString() === userIdStr) {
            room.status = 'finished';
            room.participants = room.participants.filter(
                (participant) => participant.userId.toString() !== userIdStr
            );
            await room.save();
            if (global.terminateRoomSockets) {
                await global.terminateRoomSockets(roomId);
            }
            return res.status(200).json({
                message: "Teacher has left. Session Ended.",
                terminated: true
            });
        }
        room.participants = room.participants.filter(
            (participant) => participant.userId.toString() !== userIdStr
        );
        canvasWriters.get(roomId)?.delete(userIdStr);
        await room.save();
        return res.status(200).json({
            message: "Student left room.",
            terminated: false
        });
    } catch (err) {
        return res.status(500).json({ message: "Error leaving room", error: err.message });
    }
});

roomsRouter.delete('/:roomId', userAuth, requireRoomHost(), async (req, res) => {
    try {
        const room = req.room;
        if (room.pdfPath) {
            await fs.promises.unlink(room.pdfPath).catch(() => {});
        }
        const deletion = await Room.updateOne(
            { _id: room._id },
            {
                $set: { isDeleted: true, problem: '' },
                $unset: { sessionArtifacts: 1, pdfPath: 1 }
            }
        );
        if (deletion.matchedCount === 0) {
            return res.status(404).json({ message: "Room not found." });
        }

        if (global.terminateRoomSockets) {
            await global.terminateRoomSockets(room.roomId);
        }

        res.status(200).json({
            message: "Room deleted",
            roomId: room.roomId
        });
    } catch (err) {
        res.status(500).json({ message: "Error deleting room", error: err.message });
    }
});

roomsRouter.post('/:roomId/pdf', userAuth, express.raw({ type: 'application/pdf', limit: '20mb' }), async (req, res) => {
    try {
        const { roomId } = req.params;
        const room = await Room.findOne({ roomId, isDeleted: { $ne: true } });
        if (!room) {
            return res.status(404).json({ message: 'Room not found.' });
        }

        if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
            return res.status(400).json({ message: 'Empty PDF payload.' });
        }

        const pdfDir = path.join(process.cwd(), 'server', 'uploads', 'session-pdfs');
        await fs.promises.mkdir(pdfDir, { recursive: true });
        const safeRoomId = room.roomId.replace(/[^a-zA-Z0-9_-]/g, '_');
        const filePath = path.join(pdfDir, `${safeRoomId}.pdf`);

        await fs.promises.writeFile(filePath, req.body);
        await Room.updateOne({ _id: room._id }, { $set: { pdfPath: filePath } });

        return res.status(200).json({ message: 'Session PDF saved.', roomId: room.roomId });
    } catch (err) {
        return res.status(500).json({ message: 'Error saving session PDF', error: err.message });
    }
});

roomsRouter.get('/:roomId/pdf', userAuth, async (req, res) => {
    try {
        const { roomId } = req.params;
        const room = await Room.findOne({ roomId, isDeleted: { $ne: true } });
        if (!room || !room.pdfPath) {
            return res.status(404).json({ message: 'Session PDF not found.' });
        }

        try {
            await fs.promises.access(room.pdfPath, fs.constants.R_OK);
        } catch {
            return res.status(404).json({ message: 'Session PDF file missing.' });
        }

        const safeName = (room.name || room.roomId).replace(/[^a-zA-Z0-9_-]/g, '_');
        return res.download(room.pdfPath, `${safeName}.pdf`);
    } catch (err) {
        return res.status(500).json({ message: 'Error downloading session PDF', error: err.message });
    }
});

roomsRouter.post('/:roomId/ai-review', userAuth, async (req, res) => {
    try {
        if (!process.env.GEMINI_API_KEY) {
            return res.status(503).json({ message: 'AI review is not configured.' });
        }

        const { roomId } = req.params;
        const { language, sourceCode, problemDescription, runStatus, executionOutput } = req.body;

        if (!sourceCode || typeof sourceCode !== 'string' || !sourceCode.trim()) {
            return res.status(400).json({ message: 'Source code is required for AI review.' });
        }

        const room = await Room.findOne({ roomId, isDeleted: { $ne: true } });
        if (!room) {
            return res.status(404).json({ message: 'Room not found.' });
        }

        const userIdStr = req.user._id.toString();
        const isKicked = room.kickedUsers?.some((id) => id.toString() === userIdStr);
        const isHost = room.hostId?.toString() === userIdStr;
        const isParticipant = room.participants?.some((p) => p.userId?.toString() === userIdStr);

        if (isKicked || (!isHost && !isParticipant)) {
            return res.status(403).json({ message: 'You are not authorized to access this room.' });
        }

        const prompt = `You are a concise coding mentor inside a live collaborative classroom (DevRooms).
Review the student's code against the problem description and execution result.

Problem Description:
${problemDescription || 'Not provided'}

Language: ${language || 'unknown'}
Run Status: ${runStatus || 'unknown'}
Execution Output / Error:
${executionOutput || 'None'}

Source Code:
\`\`\`${language || ''}
${sourceCode.slice(0, 12000)}
\`\`\`

Provide a clear, structured review with 3 short bullet points:
1. Algorithm & Complexity Analysis (Time and Space complexity)
2. Bug / Output Diagnosis (explain why it failed or confirm why it passed)
3. Actionable Improvement or Edge Case Hint (without giving away the entire rewritten solution if it failed)`;

        const response = await new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }).models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        return res.status(200).json({
            data: {
                review: response.text || 'No feedback generated.'
            }
        });
    } catch (err) {
        console.error('AI Review Error:', err);
        return res.status(500).json({ message: 'Failed to generate AI code review.' });
    }
});

export default roomsRouter;
























