import bcrypt from 'bcrypt';
import express from 'express';
import { z } from 'zod';
import { userAuth } from '../middleware/auth.js';
import User from '../models/User.js';

export const authRouter = express.Router();

const signupSchema = z.object({
    name: z
        .string()
        .trim()
        .min(3, "Name must be 3 chars long.")
        .max(50, "Name can't exceed 50 chars."),
    emailId: z
        .string()
        .trim()
        .email("Please enter a valid email.")
        .transform((email) => email.toLowerCase()),
    password: z
        .string()
        .refine((password) => [...password].length >= 15, "Password must be 15 chars long.")
        .refine((password) => Buffer.byteLength(password, 'utf8') <= 72, "Password must not exceed 72 bytes.")
});

const loginSchema = z.object({
    emailId: z.string().trim().email().transform((email) => email.toLowerCase()),
    password: z.string().min(1).refine((password) => Buffer.byteLength(password, 'utf8') <= 72)
});

const DUMMY_PASSWORD_HASH = bcrypt.hashSync('devrooms-timing-check', 12);

const cookieOptions = () => ({
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict'
});

authRouter.post('/signup', async (req, res) => {
    const validation = signupSchema.safeParse(req.body);
    if (!validation.success) {
        return res.status(400).json({
            message: validation.error.issues[0]?.message || "Invalid signup details."
        });
    }

    try {
        const { name, emailId, password } = validation.data;
        const existingUser = await User.findOne({ emailId });
        if (existingUser) {
            return res.status(409).json({ message: "User already exists!" });
        }

        const passwordHash = await bcrypt.hash(password, 12);
        const savedUser = await new User({
            name,
            emailId,
            password: passwordHash,
        }).save();

        const token = await savedUser.getJWT();
        res.cookie('token', token, {
            ...cookieOptions(),
            expires: new Date(Date.now() + 7 * 24 * 3600000)
        });

        return res.status(201).json({
            message: "User registered successfully!",
            data: {
                _id: savedUser._id,
                name: savedUser.name,
                emailId: savedUser.emailId,
                avatarUrl: savedUser.avatarUrl,
                displayName: savedUser.displayName
            }
        });
    } catch (err) {
        console.error("Signup failed:", err);
        if (err?.code === 11000) {
            return res.status(409).json({ message: "Error with the given details." });
        }
        return res.status(500).json({ message: "Unable to create account." });
    }
});

authRouter.post('/login', async (req, res) => {
    const validation = loginSchema.safeParse(req.body);
    if (!validation.success) {
        return res.status(401).json({ message: "Invalid credentials!" });
    }

    try {
        const { emailId, password } = validation.data;
        const user = await User.findOne({ emailId }).select('+password');
        if (!user) {
            await bcrypt.compare(password, DUMMY_PASSWORD_HASH);
            return res.status(401).json({ message: "Invalid credentials!" });
        }

        const isPasswordValid = await user.validatePassword(password);
        if (!isPasswordValid) {
            return res.status(401).json({ message: "Invalid credentials!" });
        }

        const token = await user.getJWT();
        res.cookie('token', token, {
            ...cookieOptions(),
            expires: new Date(Date.now() + 7 * 24 * 3600000)
        });

        return res.status(200).json({
            message: "Logged In!",
            _id: user._id,
            name: user.name || [user.firstName, user.lastName].filter(Boolean).join(' ').trim(),
            emailId: user.emailId,
            avatarUrl: user.avatarUrl || '',
            displayName: user.displayName || '',

        });
    } catch (err) {
        console.error("Login failed:", err);
        return res.status(500).json({ message: "Unable to log in." });
    }
});

authRouter.post('/logout', userAuth, async (req, res) => {
    try {
        req.user.tokenVersion += 1;
        await req.user.save();
        global.terminateUserSockets?.(req.user._id.toString());
        res.clearCookie('token', cookieOptions());
        return res.status(200).json({ message: "Logged Out!" });
    } catch (err) {
        console.error("Logout failed:", err);
        return res.status(500).json({ message: "Unable to log out." });
    }
});

authRouter.get('/profile', userAuth, async (req, res) => {
    try {
        const user = req.user;
        return res.status(200).json({
            _id: user._id,
            name: user.name,
            emailId: user.emailId,
            avatarUrl: user.avatarUrl || '',
            displayName: user.displayName || ''
        });
    } catch (err) {
        console.error("Profile fetch failed:", err);
        return res.status(500).json({ message: "Unable to fetch profile." });
    }
});

authRouter.put('/profile', userAuth, async (req, res) => {
    try {
        const { displayName, avatarUrl } = req.body;

        if (displayName !== undefined) {
            if (typeof displayName !== 'string') {
                return res.status(400).json({ message: "Display name must be text." });
            }
            const trimmed = displayName.trim();
            if (trimmed !== '') {
                if (trimmed.length < 2 || trimmed.length > 50) {
                    return res.status(400).json({ message: "Display name must be between 2 and 50 chars long." });
                }
                req.user.displayName = trimmed;
            } else {
                req.user.displayName = req.user.name;
            }
        }

        if (avatarUrl !== undefined) {
            if (typeof avatarUrl !== 'string') {
                return res.status(400).json({ message: "Avatar URL must be text." });
            }
            req.user.avatarUrl = avatarUrl;
        }

        const updatedUser = await req.user.save();

        return res.status(200).json({
            message: "Profile Updated!",
            data: {
                _id: updatedUser._id,
                name: updatedUser.name,
                emailId: updatedUser.emailId,
                avatarUrl: updatedUser.avatarUrl || '',
                displayName: updatedUser.displayName || ''
            }
        });
    } catch (err) {
        console.error("Profile update failed:", err);
        return res.status(500).json({ message: "Unable to update profile." });
    }
});



