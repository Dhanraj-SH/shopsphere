import User from '../models/User.js';
import isObject from '../utils/isObject.js';

export const register = async (req, res, next) => {
    try {
        if (!isObject(req.body)) {
            return res.status(400).json({ error: 'Registration data must be a JSON object' });
        }

        const { name, email, password } = req.body;

        if (typeof name !== 'string'
            || typeof email !== 'string'
            || typeof password !== 'string') {
            return res.status(400).json({ error: 'Name, email, and password are required' });
        }

        const normalizedEmail = email.toLowerCase().trim();
        const userExists = await User.checkUserExists(normalizedEmail);

        if (userExists) {
            return res.status(409).json({
                error: 'A user with that email already exists'
            });
        }

        const user = await User.createUser(name, email, password);

        res.status(201).json({
            message: 'User registration successful',
            data: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        next(error);
    }
};