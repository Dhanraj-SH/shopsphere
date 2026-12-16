import mongoose from 'mongoose';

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
            enum: [
                'Electronics',
                'Clothing',
                'Home & Kitchen',
                'Books',
                'Beauty',
                'Sports & Outdoors'
            ]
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

productSchema.statics.findByCategory = function (category) {
    return this.find({ category, isActive: true });
};

productSchema.statics.getProductList = function () {
    return this.find({ isActive: true }).sort({ createdAt: -1, _id: -1 });
};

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

productSchema.methods.isInStock = function () {
    return this.isActive && this.stock > 0;
};

const Product = mongoose.model("Product", productSchema);
export default Product;