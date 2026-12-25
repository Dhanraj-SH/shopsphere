import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 3,
            maxlength: 80
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true,
            minlength: 8,
            select: false
        },

        role: {
            type: String,
            enum: ['customer', 'admin'],
            default: 'customer'
        },
    }, {
        timestamps: true
    }
);

userSchema.pre('save', async function () {
    if(!this.isModified('password')) return;
    this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = function (password) {
    return bcrypt.compare(password, this.password);
};

userSchema.statics.checkUserExists = function (email) {
    return this.exists({ email: email.toLowerCase().trim() });
};

userSchema.statics.findByEmailWithPassword = function (email) {
    return this.findOne({ email: email.toLowerCase().trim() }).select('+password');
};

userSchema.statics.getUserById = function (userId) {
    return this.findById(userId);
};

userSchema.statics.createUser = function (name, email, password) {
    return this.create({
        name,
        email: email.toLowerCase().trim(),
        password,
        role: 'customer'
    });
};

const User = mongoose.model("User", userSchema);

export default User;