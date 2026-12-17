import { Router } from 'express';
import { createProduct, deleteProduct, getProductById, getProducts, updateProduct } from '../controller/productController.js';
import validateObjectId from '../middleware/validateObjectId.js';
import validateProductQuery from '../middleware/validateProductQuery.js';

const productRoutes = Router();

productRoutes.get('/', validateProductQuery, getProducts);
productRoutes.get('/:id', validateObjectId(), getProductById);
productRoutes.post('/', createProduct);
productRoutes.patch('/:id', validateObjectId(), updateProduct);
productRoutes.delete('/:id', validateObjectId(), deleteProduct);

export default productRoutes;
