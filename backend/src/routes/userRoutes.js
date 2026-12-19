import { Router } from 'express';
import { register } from '../controller/userController.js';

const userRoutes = Router();

userRoutes.post('/register', register);

export default userRoutes;
