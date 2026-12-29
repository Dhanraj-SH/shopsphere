import { env } from '../config/env.js';

const getRetryAfter = (resetTime) => Math.max(
    1,
    Math.ceil((resetTime - Date.now()) / 1000)
);

const rateLimiter = ({
    limit,
    windowMs,
    keyGenerator = (req) => req.ip,
    skip = () => false,
    countStatus
}) => {
    const requests = new Map();

    const cleanup = () => {
        const cutoff = Date.now() - windowMs;

        for (const [key, timestamps] of requests) {
            const active = timestamps.filter((timestamp) => timestamp > cutoff);

            if (active.length === 0) {
                requests.delete(key);
            } else {
                requests.set(key, active);
            }
        }
    };

    const cleanupTimer = setInterval(cleanup, Math.min(windowMs, 60000));
    cleanupTimer.unref();

    return (req, res, next) => {
        if (skip(req)) {
            return next();
        }

        const key = keyGenerator(req);
        const now = Date.now();
        const cutoff = now - windowMs;
        const timestamps = (requests.get(key) || [])
            .filter((timestamp) => timestamp > cutoff);

        if (timestamps.length >= limit) {
            const resetTime = timestamps[0] + windowMs;
            res.setHeader('Retry-After', String(getRetryAfter(resetTime)));
            res.setHeader('RateLimit-Limit', String(limit));
            res.setHeader('RateLimit-Remaining', '0');
            res.setHeader('RateLimit-Reset', String(Math.ceil(resetTime / 1000)));
            return res.status(429).json({
                error: 'Too many requests. Try again later.'
            });
        }

        const resetTime = timestamps.length > 0
            ? timestamps[0] + windowMs
            : now + windowMs;

        res.setHeader('RateLimit-Limit', String(limit));
        res.setHeader(
            'RateLimit-Remaining',
            String(Math.max(0, limit - timestamps.length - (countStatus ? 0 : 1)))
        );
        res.setHeader('RateLimit-Reset', String(Math.ceil(resetTime / 1000)));

        if (countStatus) {
            res.on('finish', () => {
                if (countStatus.includes(res.statusCode)) {
                    const active = (requests.get(key) || [])
                        .filter((timestamp) => timestamp > Date.now() - windowMs);
                    active.push(Date.now());
                    requests.set(key, active);
                }
            });
            return next();
        }

        timestamps.push(now);
        requests.set(key, timestamps);
        next();
    };
};

const globalLimiter = rateLimiter({
    limit: env.RATE_LIMIT_GLOBAL_MAX,
    windowMs: env.RATE_LIMIT_GLOBAL_WINDOW_MS,
    skip: (req) => req.path === '/health'
});

const loginLimiter = rateLimiter({
    limit: env.RATE_LIMIT_LOGIN_MAX,
    windowMs: env.RATE_LIMIT_LOGIN_WINDOW_MS,
    keyGenerator: (req) => `${req.ip}:${req.validatedBody?.email || 'unknown'}`,
    countStatus: [401]
});

const registerLimiter = rateLimiter({
    limit: env.RATE_LIMIT_REGISTER_MAX,
    windowMs: env.RATE_LIMIT_REGISTER_WINDOW_MS
});

export { rateLimiter, globalLimiter, loginLimiter, registerLimiter };
