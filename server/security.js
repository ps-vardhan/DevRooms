import jwt from 'jsonwebtoken';

const defaultOrigins = ['http:

export const getAllowedOrigins = () => {
    const configuredOrigins = process.env.CLIENT_ORIGINS;
    const origins = configuredOrigins
        ? configuredOrigins.split(',').map((origin) => origin.trim()).filter(Boolean)
        : defaultOrigins;

    return new Set(origins.map((origin) => new URL(origin).origin));
};

export const isAllowedOrigin = (origin) =>
    typeof origin === 'string' && getAllowedOrigins().has(origin);

export const isTokenVersionCurrent = (tokenVersion, currentVersion) =>
    (tokenVersion ?? 0) === currentVersion;

export const verifyAndConsumeWebSocketTicket = (
    token,
    roomId,
    usedTickets,
    now = Date.now()
) => {
    if (typeof token !== 'string' || token.length === 0) {
        throw new Error('Missing WebSocket ticket.');
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new Error('JWT_SECRET is not configured.');
    }

    const claims = jwt.verify(token, secret, {
        algorithms: ['HS256'],
        clockTimestamp: Math.floor(now / 1000)
    });

    if (
        typeof claims === 'string' ||
        claims.type !== 'websocket' ||
        claims.roomId !== roomId ||
        !['teacher', 'host', 'student'].includes(claims.role) ||
        typeof claims.sub !== 'string' ||
        typeof claims.jti !== 'string' ||
        typeof claims.exp !== 'number'
    ) {
        throw new Error('Invalid WebSocket ticket.');
    }

    for (const [ticketId, expiresAt] of usedTickets) {
        if (expiresAt <= now) {
            usedTickets.delete(ticketId);
        }
    }

    if (usedTickets.has(claims.jti)) {
        throw new Error('WebSocket ticket has been used.');
    }

    usedTickets.set(claims.jti, claims.exp * 1000);
    return {
        userId: claims.sub,
        role: claims.role,
        tokenVersion: claims.tokenVersion
    };
};




