import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema({
    roomId: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    password: {
        type: String,
        default: null,
        select: false,
    },
    hostId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    participants: [{
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        role: {
            type: String,
            enum: ['teacher', 'host', 'student'],
            required: true
        },
        joinedAt: {
            type: Date,
            default: Date.now
        }
    }],
    canvasWriterIds: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    allowStudentCanvas: {
        type: Boolean,
        default: false
    },
    kickedUsers: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    kickedUserIds: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    problem: {
        type: String,
        default: ''
    },
    status: {
        type: String,
        enum: ['waiting', 'active', 'finished'],
        default: 'waiting'
    },
    sessionMetadata: {
        language: {
            type: String,
            default: 'java'
        },
        maxParticipants: { type: Number, default: 50 },
    },
    isDeleted: {
        type: Boolean,
        default: false
    },
    sessionArtifacts: {
        problemDescription: { type: String, default: '' },
        code: { type: String, default: '' },
        canvas: { type: String, default: '' },
        savedAt: { type: Date, default: null },
    },
    pdfPath: {
        type: String,
        default: null,
    },
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
});

roomSchema.virtual('participantCount').get(function () {
    return this.participants ? this.participants.length : 0;
});

const Room = mongoose.model('Room', roomSchema);
export default Room;
