import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

const authMiddleware = (req, res, next) => {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Authentication required' });
    }

    const token = authorization.slice(7).trim();

    if (!token) {
        return res.status(401).json({ error: 'Authentication required' });
    }

    try {
        const payload = jwt.verify(token, env.JWT_SECRET);
        req.user = {
            id: payload.sub,
            role: payload.role
        };
        next();
    } catch (_error) {
        return res.status(401).json({ error: 'Invalid or expired token' });
    }
};

export default authMiddleware;
