import Room from './models/Room.js';
import User from './models/User.js';
import { isTokenVersionCurrent, verifyAndConsumeWebSocketTicket } from './security.js';

export const createRoomAuthenticator = ({
    usedTickets,
    peerMetadata,
    onRoomAuthenticated,
    RoomModel = Room,
    UserModel = User
}) => async ({ token, documentName, connectionConfig, context }) => {
    try {
        const match = documentName.match(/^room-([a-zA-Z0-9-]+)-shared$/);
        if (!match) {
            throw new Error('Invalid document name.');
        }

        const roomId = match[1];
        const ticket = verifyAndConsumeWebSocketTicket(token, roomId, usedTickets);
        let room;
        let user;
        try {
            [room, user] = await Promise.all([
                RoomModel.findOne({ roomId, isDeleted: { $ne: true } }),
                UserModel.findById(ticket.userId).select('_id tokenVersion')
            ]);
        } catch (error) {
            console.error('Hocuspocus authentication lookup failed:', error);
            throw new Error('Unable to verify room access.', { cause: error });
        }

        if (!room || room.status === 'finished' || !user) {
            throw new Error('Room access denied.');
        }

        const isMember = room.participants.some(
            (participant) => participant.userId.toString() === user._id.toString()
        );
        const role = room.hostId.toString() === user._id.toString() ? 'host' : 'student';
        if (
            !isMember ||
            !isTokenVersionCurrent(ticket.tokenVersion, user.tokenVersion) ||
            ticket.role !== role
        ) {
            throw new Error('Room access denied.');
        }
        if (!context?.peer) {
            throw new Error('Missing WebSocket connection context.');
        }

        connectionConfig.readOnly = role === 'student';
        peerMetadata.set(context.peer, {
            userId: user._id.toString(),
            roomId,
            role
        });
        onRoomAuthenticated?.(roomId);

        return { userId: user._id.toString(), roomId, role };
    } catch (error) {
        context?.peer?.close(1008, 'Authentication failed');
        throw error;
    }
};
