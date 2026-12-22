import rateLimit, { ipKeyGenerator } from 'express-rate-limit';

const windowMs = 15 * 60 * 1000;
const failuresByEmail = new Map();

const normalizedEmail = (req) => {
    const email = req.body?.emailId;
    return typeof email === 'string' ? email.trim().toLowerCase() : '';
};

const pruneExpiredFailures = (now) => {
    for (const [email, record] of failuresByEmail) {
        if (now - record.lastFailure >= windowMs) {
            failuresByEmail.delete(email);
        } else {
            break;
        }
    }
};

export const getProgressiveLoginDelay = (failedAttempts) =>
    Math.min(Math.max(0, failedAttempts - 1) * 250, 5000);

export const progressiveLoginDelay = (req, res, next) => {
    const email = normalizedEmail(req);
    if (!email) {
        return next();
    }

    const now = Date.now();
    pruneExpiredFailures(now);
    const failures = failuresByEmail.get(email)?.count || 0;
    const delay = getProgressiveLoginDelay(failures);

    res.once('finish', () => {
        if (res.statusCode >= 400 && res.statusCode < 500) {
            failuresByEmail.delete(email);
            failuresByEmail.set(email, {
                count: failures + 1,
                lastFailure: Date.now()
            });
            if (failuresByEmail.size > 10000) {
                failuresByEmail.delete(failuresByEmail.keys().next().value);
            }
        } else if (res.statusCode < 400) {
            failuresByEmail.delete(email);
        }
    });

    if (delay === 0) {
        return next();
    }

    const timer = setTimeout(next, delay);
    res.once('close', () => {
        if (!res.writableEnded) {
            clearTimeout(timer);
        }
    });
};

const rateLimitResponse = {
    message: 'Too many attempts. Please try again later.'
};

export const loginIpEmailLimiter = rateLimit({
    windowMs,
    limit: 5,
    keyGenerator: (req) =>
        `${ipKeyGenerator(req.ip)}:${normalizedEmail(req) || '<invalid-email>'}`,
    skipSuccessfulRequests: true,
    standardHeaders: true,
    legacyHeaders: false,
    message: rateLimitResponse
});

export const signupLimiter = rateLimit({
    windowMs,
    limit: 5,
    keyGenerator: (req) => ipKeyGenerator(req.ip),
    skipSuccessfulRequests: true,
    standardHeaders: true,
    legacyHeaders: false,
    message: rateLimitResponse
});
