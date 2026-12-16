import mongoose from 'mongoose';
import { connectDatabase } from '../config/database.js';
import Product from '../models/Product.js';

const sampleProducts = [
    { name: 'Wireless Noise-Cancelling Headphones', description: 'Over-ear headphones with active noise cancellation and a long-lasting battery.', price: 129.99, category: 'Electronics', stock: 24 },
    { name: 'Portable Bluetooth Speaker', description: 'Compact, water-resistant speaker for indoor and outdoor listening.', price: 59.99, category: 'Electronics', stock: 38 },
    { name: 'USB-C Fast Charger', description: 'A compact 45-watt USB-C charger for phones, tablets, and accessories.', price: 29.99, category: 'Electronics', stock: 65 },
    { name: 'Wireless Ergonomic Mouse', description: 'A comfortable wireless mouse with adjustable sensitivity.', price: 39.99, category: 'Electronics', stock: 31 },

    { name: 'Classic Cotton T-Shirt', description: 'A soft, everyday cotton T-shirt with a relaxed fit.', price: 19.99, category: 'Clothing', stock: 52 },
    { name: 'Lightweight Zip Hoodie', description: 'A versatile mid-layer hoodie with a full-length zipper.', price: 49.99, category: 'Clothing', stock: 27 },
    { name: 'Everyday Denim Jeans', description: 'Straight-fit denim jeans designed for everyday wear.', price: 64.99, category: 'Clothing', stock: 19 },
    { name: 'Insulated Rain Jacket', description: 'A lightweight water-resistant jacket for wet and windy days.', price: 89.99, category: 'Clothing', stock: 14 },

    { name: 'Ceramic Coffee Mug Set', description: 'A set of four durable ceramic mugs for coffee, tea, and other hot drinks.', price: 24.99, category: 'Home & Kitchen', stock: 42 },
    { name: 'Stainless Steel Water Bottle', description: 'A reusable insulated bottle that keeps drinks cold or warm.', price: 27.99, category: 'Home & Kitchen', stock: 36 },
    { name: 'Non-Stick Frying Pan', description: 'A versatile non-stick pan for everyday stovetop cooking.', price: 34.99, category: 'Home & Kitchen', stock: 21 },
    { name: 'Cotton Bath Towel Set', description: 'A set of absorbent cotton towels for the bathroom.', price: 39.99, category: 'Home & Kitchen', stock: 18 },

    { name: 'The Practical Home Cookbook', description: 'A collection of approachable recipes for everyday meals.', price: 22.00, category: 'Books', stock: 33 },
    { name: 'A Guide to Urban Gardening', description: 'A beginner-friendly guide to growing plants in small spaces.', price: 18.50, category: 'Books', stock: 25 },
    { name: 'Introduction to Personal Finance', description: 'A practical introduction to budgeting, saving, and financial planning.', price: 21.00, category: 'Books', stock: 29 },
    { name: 'Short Stories for the Weekend', description: 'A collection of contemporary short fiction for relaxed reading.', price: 16.99, category: 'Books', stock: 17 },

    { name: 'Daily Moisturizing Cream', description: 'A lightweight moisturizer for everyday skincare routines.', price: 18.99, category: 'Beauty', stock: 44 },
    { name: 'Gentle Foaming Cleanser', description: 'A mild face cleanser for daily use.', price: 14.99, category: 'Beauty', stock: 39 },
    { name: 'Mineral Sunscreen SPF 30', description: 'A broad-spectrum mineral sunscreen for daily outdoor protection.', price: 21.99, category: 'Beauty', stock: 32 },
    { name: 'Nourishing Hair Conditioner', description: 'A daily conditioner formulated to soften and detangle hair.', price: 12.99, category: 'Beauty', stock: 28 },

    { name: 'Adjustable Yoga Mat', description: 'A supportive, non-slip mat for stretching and yoga practice.', price: 32.99, category: 'Sports & Outdoors', stock: 23 },
    { name: 'Stainless Steel Hiking Bottle', description: 'A durable bottle designed for day hikes and outdoor trips.', price: 25.99, category: 'Sports & Outdoors', stock: 34 },
    { name: 'Resistance Band Set', description: 'A set of resistance bands for strength and mobility exercises.', price: 19.99, category: 'Sports & Outdoors', stock: 41 },
    { name: 'Compact Camping Lantern', description: 'A portable LED lantern with adjustable brightness for camping.', price: 36.99, category: 'Sports & Outdoors', stock: 16 }
];

const seedProducts = async () => {
    await connectDatabase();

    try {
        const names = sampleProducts.map(({ name }) => name);
        const existingNames = new Set(
            await Product.distinct('name', { name: { $in: names } })
        );
        const productsToInsert = sampleProducts.filter(({ name }) => !existingNames.has(name));

        if (productsToInsert.length > 0) {
            await Product.insertMany(productsToInsert);
        }

        console.log(`Seeded ${productsToInsert.length} products; skipped ${existingNames.size} existing products.`);
    } finally {
        await mongoose.disconnect();
    }
};

seedProducts().catch((error) => {
    console.error('Product seeding failed:', error);
    process.exitCode = 1;
});
