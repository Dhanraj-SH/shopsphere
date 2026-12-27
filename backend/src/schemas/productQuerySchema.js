import { z } from 'zod';
import { PRODUCT_CATEGORIES } from '../models/Product.js';

const productQuerySchema = z.object({
    keyword: z.string().trim().min(1).optional(),
    category: z.enum(PRODUCT_CATEGORIES).optional(),
    minPrice: z.coerce.number().nonnegative().optional(),
    maxPrice: z.coerce.number().nonnegative().optional(),
    sort: z.enum(['price_asc', 'price_desc', 'newest']).default('newest'),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(12)
}).strict().refine(
    (filters) => filters.minPrice === undefined
        || filters.maxPrice === undefined
        || filters.minPrice <= filters.maxPrice,
    { message: 'minPrice cannot be greater than maxPrice', path: ['price'] }
);

export default productQuerySchema;
