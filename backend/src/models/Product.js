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
            required: true,
        },

        stock: {
            type: Number,
            min: 1,
            default: 0,
            validate: {
                validator: Number.isInteger,
                message: 'Stock Must be a whole number'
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

productSchema.method.isInStock = function () {
    return this.isActive && this.stock > 0;
};

const Product = mongoose.model("Product", productSchema);
export default Product;