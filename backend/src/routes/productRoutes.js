import { Router } from 'express';
import { createProduct, deleteProduct, getProductById, getProducts, updateProduct } from '../controller/productController.js';
import adminMiddleware from '../middleware/adminMiddleware.js';
import authMiddleware from '../middleware/authMiddleware.js';
import cacheCatalogue from '../middleware/cacheCatalogue.js';
import validateMiddleware from '../middleware/validateMiddleware.js';
import validateObjectId from '../middleware/validateObjectId.js';
import productQuerySchema from '../schemas/productQuerySchema.js';
import { createProductSchema, updateProductSchema } from '../schemas/productWriteSchema.js';

const productRoutes = Router();

productRoutes.get('/', cacheCatalogue, validateMiddleware(productQuerySchema, 'query'), getProducts);
productRoutes.get('/:id', validateObjectId(), getProductById);
productRoutes.post('/', authMiddleware, adminMiddleware, validateMiddleware(createProductSchema), createProduct);
productRoutes.patch('/:id', authMiddleware, adminMiddleware, validateObjectId(), validateMiddleware(updateProductSchema), updateProduct);
productRoutes.delete('/:id', authMiddleware, adminMiddleware, validateObjectId(), deleteProduct);

export default productRoutes;
