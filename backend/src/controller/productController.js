import Product from '../models/Product.js';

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
    const product = await Product.createProduct(req.validatedBody);
    res.status(201).json({ data: product });
};

export const updateProduct = async (req, res) => {
    const product = await Product.updateProduct(req.params.id, req.validatedBody);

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
