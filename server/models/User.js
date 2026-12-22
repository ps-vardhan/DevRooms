import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';

const userInfo = new mongoose.Schema({
    firstName: {
        type: String,
        required: true,
        minlength: 2,
        maxlength: 30
    },
    lastName: {
        type: String,
        required: false,
        minlength: 2,
        maxlength: 30
    },
    emailId: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    password: {
        type: String,
        required: true,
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
        required: false,
        validate: {
            validator: function(v) {
                return v === '' || (v.length >= 2 && v.length <= 30);
            },
            message: 'Display name must be between 2 and 30 characters.'
        },
        default: ''
    }
}, {
    timestamps: true
});

userInfo.pre('save', function () {
    if (!this.isNew && this.isModified('password')) {
        this.tokenVersion += 1;
    }
});

userInfo.methods.getJWT = async function () {
    const user = this;
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
        throw new Error("FATAL: JWT_SECRET environment variable is not defined!");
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
    const passwordHash = user.password;
    return await bcrypt.compare(userPassword, passwordHash);
};

const User = mongoose.model('User', userInfo);
export default User;
