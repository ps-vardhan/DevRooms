import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';

const userInfo = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true,
        minlength: [3, 'Name must be 3 chars long'],
        maxlength: 30,
    },
    firstName: {
        type: String,
        maxlength: 30,
    },
    lastName: {
        type: String,
        maxlength: 30,
    },
    emailId: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        trim: true,
        lowercase: true,
        match: [
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            'Please provide valid email address',
        ]
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        select: false
    },
    tokenVersion: {
        type: Number,
        default: 0
    },
    avatarUrl: {
        type: String,
        default: ''
    },
    displayName: {
        type: String,
        trim: true,
        maxlength: 50,
        default: '',
    },
}, {
    timestamps: true
});

userInfo.pre('validate', function () {
    if (!this.name) {
        const legacyName = [this.firstName, this.lastName].filter(Boolean).join(' ').trim();
        if (legacyName) this.name = legacyName;
    }
});

userInfo.pre('save', function () {
    if (this.isModified('name') && this.name) {
        if (!this.displayName) {
            this.displayName = this.name;
        }

        if (!this.avatarUrl || !this.avatarUrl.startsWith('http')) {
            const words = this.name.trim().split(/\s+/);
            this.avatarUrl =
                words.length > 1
                    ? (words[0][0] + words[words.length - 1][0]).toUpperCase()
                    : this.name.slice(0, 2).toUpperCase();
        }
    }
    if (!this.isNew && this.isModified('password')) {
        this.tokenVersion += 1;
    }
});

userInfo.methods.getJWT = async function () {
    const user = this;
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
        throw new Error("FATAL: JWT_SECRET env variable not defined!");
    }
    const token = jwt.sign(
        { _id: user._id, tokenVersion: user.tokenVersion },
        jwtSecret,
        { expiresIn: '7d', algorithm: 'HS256' }
    );
    return token;
};

userInfo.methods.validatePassword = async function (userPassword) {
    const user = this;
    return await bcrypt.compare(userPassword, user.password);
};

const User = mongoose.model('User', userInfo);
export default User;



