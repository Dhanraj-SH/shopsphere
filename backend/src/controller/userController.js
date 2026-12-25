import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';

export const register = async (req, res, next) => {
    try {
        const { name, email, password } = req.validatedBody;

        const userExists = await User.checkUserExists(email);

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

export const login = async (req, res, next) => {
    try {
        const { email, password } = req.validatedBody;

        const user = await User.findByEmailWithPassword(email);

        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({
                error: 'Invalid email or password'
            });
        }

        const token = generateToken(user);

        res.status(200).json({
            message: 'Login successful',
            data: {
                token,
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role
                }
            }
        });
    } catch (error) {
        next(error);
    }
};

export const getMe = async (req, res, next) => {
    try {
        const user = await User.getUserById(req.user.id);

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.status(200).json({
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