import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.js';

const name = process.env.ADMIN_NAME?.trim();
const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;
const mongoUri = process.env.MONGO_URI;

if (!mongoUri) {
    throw new Error('MONGO_URI is required');
}

if (!name || name.length < 3) {
    throw new Error('ADMIN_NAME must contain at least 3 characters');
}

if (!email) {
    throw new Error('ADMIN_EMAIL is required');
}

if (!password || password.length < 8) {
    throw new Error('ADMIN_PASSWORD must contain at least 8 characters');
}

try {
    await mongoose.connect(mongoUri);

    let user = await User.findOne({ email });

    if (user) {
        user.name = name;
        user.password = password;
        user.role = 'admin';
        await user.save();
        console.log(`Updated admin account: ${email}`);
    } else {
        user = await User.create({
            name,
            email,
            password,
            role: 'admin'
        });
        console.log(`Created admin account: ${email}`);
    }
} catch (error) {
    console.error('Failed to seed admin account:', error.message);
    process.exitCode = 1;
} finally {
    await mongoose.disconnect();
}
