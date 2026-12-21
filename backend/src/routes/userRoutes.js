import { Router } from 'express';
import { register } from '../controller/userController.js';
import validateMiddleware from '../middleware/validateMiddleware.js';
import registerSchema from '../schemas/registerSchema.js';

const userRoutes = Router();

userRoutes.post('/register', validateMiddleware(registerSchema), register);

export default userRoutes;
