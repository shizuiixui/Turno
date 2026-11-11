import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true,
        },
        password: {
            type: String,
            required: true,
        },
        isVerified: {
            type: Boolean,
            default: false,
        },
        otp: {
            type: String
        },
        otpExpires: {
            type: Date
        },
        apartmentId: {
            type: mongoose.Schema.Types.ObjectId, ref: 'Apartment', default: null
        },
        avatarColor: {
            type: String,
            default: '#FF3366'
        },
        createdAt: {
            type: Date,
            default: Date.now
        }
    }
);

export const User = mongoose.model('User', userSchema);