import User from '../models/User.js';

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