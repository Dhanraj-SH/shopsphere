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
}).refine(
    (filters) => filters.minPrice === undefined
        || filters.maxPrice === undefined
        || filters.minPrice <= filters.maxPrice,
    { message: 'minPrice cannot be greater than maxPrice', path: ['price'] }
);

const validateProductQuery = (req, res, next) => {
    const parsed = productQuerySchema.safeParse(req.query);

    if (!parsed.success) {
        return res.status(400).json({
            error: 'Invalid query parameters',
            details: parsed.error.issues.map((issue) => ({
                field: issue.path.join('.'),
                message: issue.message
            }))
        });
    }

    req.validatedQuery = parsed.data;
    next();
};

export default validateProductQuery;
