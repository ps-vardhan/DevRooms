import jwt from 'jsonwebtoken';
import Room from '../models/Room.js';
import User from '../models/User.js';
import { isTokenVersionCurrent } from '../security.js';

export const userAuth = async (req, res, next) => {
    try {
        let token = req.cookies?.token;
        if (!token) {
            const authHeader = req.headers['authorization'];
            token = authHeader && authHeader.split(' ')[1];
        }

        if (!token) {
            return res.status(401).json({ message: "Please login" });
        }

        const jwtSecret = process.env.JWT_SECRET;
        if (!jwtSecret) {
            throw new Error("FATAL: JWT_SECRET env variable not defined!");
        }
        const decoded = jwt.verify(token, jwtSecret, { algorithms: ['HS256'] });

        if (!decoded || typeof decoded !== 'object' || typeof decoded._id !== 'string') {
            return res.status(401).json({ message: "Invalid token" });
        }
        const user = await User.findById(decoded._id);
        if (!user) {
            return res.status(401).json({ message: "User not found" });
        }

        if (!isTokenVersionCurrent(decoded.tokenVersion, user.tokenVersion)) {
            return res.status(401).json({ message: "Invalid token" });
        }

        if (!user.name) {
            user.name = [user.firstName, user.lastName].filter(Boolean).join(' ').trim();
        }

        req.user = user;
        next();

    } catch (err) {
        console.error("Auth Middleware Error:", err);
        if (err instanceof jwt.TokenExpiredError) {
            return res.status(401).json({ message: "Token has expired" });
        }
        if (err instanceof jwt.JsonWebTokenError) {
            return res.status(401).json({ message: "Invalid token" });
        }
        res.status(500).json({ message: "Server error" });
    }
};

export const requireRoomHost = () => {
    return async (req, res, next) => {
        try {
            const { roomId } = req.params;
            if (!roomId) {
                return res.status(400).json({ message: "Room ID is missing." });
            }

            const room = await Room.findOne({ roomId, isDeleted: { $ne: true } });
            if (!room) {
                return res.status(404).json({ message: "Room not found." });
            }

            if (room.hostId.toString() !== req.user._id.toString()) {
                return res.status(403).json({ message: "Access denied." });
            }

            req.room = room;
            return next();
        } catch (err) {
            console.error("Room host authorization failed:", err);
            res.status(500).json({ message: "Server error during authorization." });
        }
    };
};

