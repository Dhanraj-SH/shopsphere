import { z } from 'zod';

const registerSchema = z.object({
    name: z.string().trim().min(3).max(80),
    email: z.string().trim().email().transform((email) => email.toLowerCase()),
    password: z.string().min(8)
}).strict();

export default registerSchema;
