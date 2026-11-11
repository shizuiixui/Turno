import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { User } from '../models/User.js';
import { sendOTPEmail } from '../utils/sendEmail.js';

// Helper to generate a 6-digit OTP
const generateOTP = () => crypto.randomInt(100000, 1000000).toString();

// Register User
export const register = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: 'Please provide name, email, and password'});
        }

        const normalizedEmail = email.toLowerCase().trim();
        const existingUser = await User.findOne({ email: normalizedEmail });

        // If user already exists and is verified, reject it
        if (existingUser && existingUser.isVerified) {
            return res.status(409).json({ success: false, message: 'An account with this email is already exists'});
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const otp = generateOTP();
        const otpExpires = new Date(Date.now() + 60 * 60 * 1000) // 1 hour

        let user;
        if (existingUser && !existingUser.isVerified) {
            existingUser.name = name;
            existingUser.password = hashedPassword;
            existingUser.otp = otp;
            existingUser.otpExpires = otpExpires;
            user = await existingUser.save();
        } else {
            // Create new user
            user = await User.create({
                name,
                email: normalizedEmail,
                password: hashedPassword,
                otp,
                otpExpires,
                isVerified: false,
            });
        }

        // Send the OTP
        await sendOTPEmail(normalizedEmail, otp, name);

        res.status(201).json({
            success: true,
            message: 'Registration successful! Please check your email for the 6-digit verification code to verify your email.',
            email: user.email,
        });
    } catch (error) {
        next (error);
    }
};

// Verify OTP
export const verifyOTP = async (req, res, next) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({ success: false, message: 'Email and OTP code are required'});
        }

        const user = await User.findOne({ email: email.toLowerCase().trim() });
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found '});
        }

        // Check expiration
        if (!user.otpExpires || user.otpExpires < Date.now()) {
            return res.status(400).json({ success: false, message: 'OTP has expired. Please request a new one.' });
        }

        // Check if OTP code match
        if (user.otp !== otp.trim()) {
            return res.status(400).json({ success: false, message: 'Invalid verification code' });
        }

        // Mark as verified and clear OTP fields
        user.isVerified = true;
        user.otp = undefined;
        user.otpExpires = undefined;
        await user.save();

        // 7-day JWT Session
        const token = jwt.sign (
            { id: user._id, email: user.email },
            process.env.JWT_SECRET || 'turno_secret_fallback',
            { expiresIn: '7d' }
        );

        res.status(200).json({
            success: true,
            message: 'Email successfully verified! Welcome to Turno.',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                apartmentId: user.apartmentId,
                avatarColor: user.avatarColor,
            },
        });
    } catch (error) {
        next(error);
    }

};

// Resend OTP
export const resendOTP = async (req, res, next) => {
    try {
        const { email } =req.body;
        if (!email) {
            return res.status(400).json({ success: false, message: 'Email is required' });
        }

        const user = await User.findOne({ email: email.toLowerCase().trim() });
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        const otp = generateOTP();
        user.otp = otp;
        user.otpExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
        await user.save();

        await sendOTPEmail(user.email, otp, user.name);

        res.status(200).json({
            success: true,
            message: 'A new verification code has been sent to your email.',
        });
    } catch (error) {
        next(error);
    }
};

// Login
export const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Please enter your email and password' })
        }

        const user = await User.findOne({ email: email.toLowerCase().trim() });
        if (!user) {
            return res.status(401).json({ success: false, message: 'Invalid email or password' });
        }

        if (!user.isVerified) {
            return res.status(403).json({
                success: false,
                message: 'Your email is not verified yet. Please verify with your OTP first.',
            });
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if(!isMatch) {
            return res.status(401).json({ success: false, message: 'invalid email or password' });
        }

        const token = jwt.sign(
            { id: user._id, email: user.email },
            process.env.JWT_SECRET || 'turno_secret_fallback',
            { expiresIn: '7d' }
        );

        res.status(200).json({
            success: true,
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                apartmentId: user.apartmentId,
                avatarColor: user.avatarColor,
            },
        });
    } catch (error) {
        next(error);
    }
}
