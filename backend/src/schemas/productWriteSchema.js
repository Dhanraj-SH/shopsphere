import { z } from 'zod';
import { PRODUCT_CATEGORIES } from '../models/Product.js';

const productWriteFields = {
    name: z.string().trim().min(1),
    description: z.string().trim().min(1),
    price: z.number().nonnegative(),
    category: z.enum(PRODUCT_CATEGORIES),
    imageUrl: z.string().trim().url().optional(),
    stock: z.number().int().nonnegative().default(0)
};

export const createProductSchema = z.object(productWriteFields).strict();

export const updateProductSchema = z.object({
    name: productWriteFields.name.optional(),
    description: productWriteFields.description.optional(),
    price: productWriteFields.price.optional(),
    category: productWriteFields.category.optional(),
    imageUrl: productWriteFields.imageUrl,
    stock: z.number().int().nonnegative().optional()
}).strict().refine(
    (body) => Object.keys(body).length > 0,
    { message: 'At least one product field is required' }
);
