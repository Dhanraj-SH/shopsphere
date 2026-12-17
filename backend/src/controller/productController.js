import Product from '../models/Product.js';
import isObject from '../utils/isObject.js';

const productFields = ['name', 'description', 'price', 'category', 'imageUrl', 'stock'];

const pickProductFields = (body) => Object.fromEntries(
    productFields
        .filter((field) => Object.prototype.hasOwnProperty.call(body, field))
        .map((field) => [field, body[field]])
);

export const getProducts = async (req, res) => {
    const result = await Product.searchProducts(req.validatedQuery);

    res.status(200).json({
        data: result.products,
        pagination: {
            total: result.total,
            page: result.page,
            pages: result.pages,
            limit: result.limit
        }
    });
};

export const getProductById = async (req, res) => {
    const product = await Product.getProductById(req.params.id);

    if (!product) {
        return res.status(404).json({ error: 'Product not found' });
    }

    res.status(200).json({ data: product });
};

export const createProduct = async (req, res) => {
    if (!isObject(req.body)) {
        return res.status(400).json({ error: 'Product data must be a JSON object' });
    }

    const product = await Product.createProduct(pickProductFields(req.body));
    res.status(201).json({ data: product });
};

export const updateProduct = async (req, res) => {
    if (!isObject(req.body)) {
        return res.status(400).json({ error: 'Product data must be a JSON object' });
    }

    const productData = pickProductFields(req.body);

    if (Object.keys(productData).length === 0) {
        return res.status(400).json({ error: 'At least one product field is required' });
    }

    const product = await Product.updateProduct(req.params.id, productData);

    if (!product) {
        return res.status(404).json({ error: 'Product not found' });
    }

    res.status(200).json({ data: product });
};

export const deleteProduct = async (req, res) => {
    const product = await Product.deleteProduct(req.params.id);

    if (!product) {
        return res.status(404).json({ error: 'Product not found' });
    }

    res.status(204).end();
};
