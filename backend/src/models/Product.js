import mongoose from 'mongoose';

export const PRODUCT_CATEGORIES = [
    'Electronics',
    'Clothing',
    'Home & Kitchen',
    'Books',
    'Beauty',
    'Sports & Outdoors'
];

const productSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },

        description: {
            type: String,
            required: true,
        },

        price: {
            type: Number,
            required: true,
            min: 0
        },

        category: {
            type: String,
            required: true,
            trim: true,
            enum: PRODUCT_CATEGORIES
        },

        imageUrl: {
            type: String,
            trim: true
        },

        stock: {
            type: Number,
            min: 0,
            default: 0,
            validate: {
                validator: Number.isInteger,
                message: 'Stock must be a whole number'
            }
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },{
        timestamps: true
    }
);

productSchema.index({ name: 'text', description: 'text' });

productSchema.index({ category: 1, price: 1 });

productSchema.index({ isActive: 1, createdAt: -1, _id: -1});

productSchema.statics.getProductById = function (productId) {
    return this.findOne({ _id: productId, isActive: true });
};

productSchema.statics.createProduct = function (productData) {
    return this.create(productData);
};

productSchema.statics.updateProduct = function (productId, productData) {
    return this.findOneAndUpdate(
        { _id: productId, isActive: true },
        { $set: productData },
        { new: true, runValidators: true }
    );
};

productSchema.statics.deleteProduct = function (productId) {
    return this.findOneAndDelete({ _id: productId, isActive: true });
};

productSchema.statics.searchProducts = async function (filters) {
    const query = { isActive: true };

    if (filters.keyword) {
        query.$text = { $search: filters.keyword };
    }

    if (filters.category) {
        query.category = filters.category;
    }

    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
        query.price = {};

        if (filters.minPrice !== undefined) {
            query.price.$gte = filters.minPrice;
        }

        if (filters.maxPrice !== undefined) {
            query.price.$lte = filters.maxPrice;
        }
    }

    let sortOption;

    if (filters.sort === 'price_asc') {
        sortOption = { price: 1, _id: 1 };
    } else if (filters.sort === 'price_desc') {
        sortOption = { price: -1, _id: -1 };
    } else {
        sortOption = { createdAt: -1, _id: -1 };
    }

    const skip = (filters.page - 1) * filters.limit;

    const [products, total] = await Promise.all([
        this.find(query)
            .sort(sortOption)
            .skip(skip)
            .limit(filters.limit)
            .lean(),
        this.countDocuments(query)
    ]);

    return {
        products,
        total,
        page: filters.page,
        limit: filters.limit,
        pages: Math.ceil(total / filters.limit)
    };
};

productSchema.methods.isInStock = function () {
    return this.isActive && this.stock > 0;
};

const Product = mongoose.model("Product", productSchema);
export default Product;