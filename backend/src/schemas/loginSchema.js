import { z } from 'zod';

const loginSchema = z.object({
    email: z.string().trim().email().transform((email) => email.toLowerCase()),
    password: z.string().min(1)
}).strict();

export default loginSchema;
