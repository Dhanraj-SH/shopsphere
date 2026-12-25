import { Router } from 'express';
import { getMe, login, register } from '../controller/userController.js';
import authMiddleware from '../middleware/authMiddleware.js';
import validateMiddleware from '../middleware/validateMiddleware.js';
import loginSchema from '../schemas/loginSchema.js';
import registerSchema from '../schemas/registerSchema.js';

const userRoutes = Router();

userRoutes.post('/register', validateMiddleware(registerSchema), register);
userRoutes.post('/login', validateMiddleware(loginSchema), login);
userRoutes.get('/me', authMiddleware, getMe);

export default userRoutes;
