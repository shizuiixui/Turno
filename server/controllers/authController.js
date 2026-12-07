import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { User } from '../models/User.js';
import { sendOTPEmail } from '../utils/sendEmail.js';
import { Apartment } from '../models/Apartment.js';
import { Chore } from '../models/Chore.js';

// Helper to generate a 6-digit OTP
const generateOTP = () => crypto.randomInt(100000, 1000000).toString();
const otpStore = new Map();
const OTP_TTL_MS = 60 * 60 * 1000; // 1 hour
const resetOtpStore = new Map();
const RESET_OTP_TTL_MS = 15 * 60 * 1000; // 15 minutes

const signToken = (user) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured');
  }
  return jwt.sign(
    { id: user._id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

// Register User
export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide name, email, and password' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser && existingUser.isVerified) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    let user;
    if (existingUser && !existingUser.isVerified) {
      existingUser.name = name;
      existingUser.password = hashedPassword;
      user = await existingUser.save();
    } else {
      user = await User.create({
        name,
        email: normalizedEmail,
        password: hashedPassword,
        isVerified: false,
      });
    }

    // Generate OTP
    const otp = generateOTP();
    otpStore.set(normalizedEmail, {
      otp,
      expiresAt: Date.now() + OTP_TTL_MS,
      attempts: 0
    });

    const emailSent = await sendOTPEmail(normalizedEmail, otp, name);
    if (!emailSent) {
      otpStore.delete(normalizedEmail);
      return res.status(502).json({
        success: false,
        message: 'Could not send verification email. Please try again shortly.',
      });
    }

    res.status(201).json({
      success: true,
      message: 'Registration successful! Please check your email for the 6-digit verification code.',
      email: user.email,
    });
  } catch (error) {
    next(error);
  }
};

// Verify OTP
export const verifyOTP = async (req, res, next) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ success: false, message: 'Email and OTP code are required' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const record = otpStore.get(normalizedEmail);
    if (!record || record.expiresAt < Date.now()) {
      otpStore.delete(normalizedEmail);
      return res.status(400).json({ success: false, message: 'OTP has expired. Please request a new one.' });
    }

    if (record.otp !== String(otp).trim()) {
      record.attempts += 1;
      if (record.attempts >= 5) {
        otpStore.delete(normalizedEmail);
        return res.status(429).json({
          success: false,
          message: 'Too many failed attempts. Please request a new code.'
        });
      }
      return res.status(400).json({ success: false, message: 'Invalid verification code' });
    }

    user.isVerified = true;
    await user.save();
    otpStore.delete(normalizedEmail);

    const token = signToken(user);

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
      }
    });
  } catch (error) {
    next(error);
  }
};

// Resend OTP
export const resendOTP = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const otp = generateOTP();
    otpStore.set(normalizedEmail, {
      otp,
      expiresAt: Date.now() + OTP_TTL_MS,
      attempts: 0,
    });

    const emailSent = await sendOTPEmail(user.email, otp, user.name);
    if (!emailSent) {
      otpStore.delete(normalizedEmail);
      return res.status(502).json({
        success: false,
        message: 'Could not send verification email. Please try again shortly.',
      });
    }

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
      return res.status(400).json({ success: false, message: 'Please enter your email and password' });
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
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const token = signToken(user);

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        apartmentId: user.apartmentId,
        avatarColor: user.avatarColor,
      }
    })
  } catch (error) {
    next(error);
  }
};

// Update Profile
export const updateProfile = async (req, res, next) => {
  try {
    const { name, avatarColor } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const oldName = user.name;
    const trimmedName = typeof name === 'string' ? name.trim() : '';

    if (trimmedName) {
      user.name = trimmedName;
    }

    if (typeof avatarColor === 'string' && /^#[0-9A-Fa-f]{6}$/.test(avatarColor)) {
      user.avatarColor = avatarColor;
    }

    await user.save();

    // Keep apartment member list & chore assignments in sync
    if (user.apartmentId) {
      const apartment = await Apartment.findById(user.apartmentId);
      if (apartment) {
        const member = apartment.members.find(
          (m) => m.name.toLowerCase() === oldName.toLowerCase()
        );
        if (member) {
          member.name = user.name;
          member.avatarColor = user.avatarColor;
          await apartment.save();
        }
      }

      if (trimmedName && oldName.toLowerCase() !== user.name.toLowerCase()) {
        await Chore.updateMany(
          { apartmentId: user.apartmentId, currentAssignee: oldName },
          { $set: { currentAssignee: user.name } }
        );
        await Chore.updateMany(
          { apartmentId: user.apartmentId, rotationOrder: oldName },
          { $set: { 'rotationOrder.$[elem]': user.name } },
          { arrayFilters: [{ elem: oldName }] }
        );
      }
    }

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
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

// Change Password
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current password and new password are required',
      });
    }

    if (typeof newPassword !== 'string' || newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 8 characters long',
      });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect',
      });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password updated successfully',
    });
  } catch (error) {
    next(error);
  }
};

// Forgot Password
export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email || typeof email !== 'string') {
      return res.status(400).json({ success: false, message: 'Email is required!' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });

    if (user && user.isVerified) {
      const otp = generateOTP();
      resetOtpStore.set(normalizedEmail, {
        otp,
        expiresAt: Date.now() + RESET_OTP_TTL_MS,
        attempts: 0,
      });

      const emailSent = await sendOTPEmail(user.email, otp, user.name);
      if (!emailSent) {
        resetOtpStore.delete(normalizedEmail);
        return res.status(502).json({
          success: false,
          message: 'Could not send password reset email. Please try again shortly.',
        });
      }
    }

    res.status(200).json({
      success: true,
      message: 'If an account exists for that email, a 6-digit reset code has been sent.',
    });
  } catch (error) {
    next(error);
  }
};

// Reset Password
export const resetPassword = async (req, res, next) => {
    try {
      const { email, otp, newPassword } = req.body;

       if (!email || !otp || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Email, reset code, and new password are required',
      });
    }

    if (typeof newPassword !== 'string' || newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 8 characters long',
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const record = resetOtpStore.get(normalizedEmail);

    if (!record || record.expiresAt < Date.now()) {
      resetOtpStore.delete(normalizedEmail);
      return res.status(400).json({
        success: false,
        message: 'Reset code has expired. Please request a new one.',
      });
    }

    if (record.otp !== String(otp).trim()) {
      record.attempts += 1;
      if (record.attempts >= 5) {
        resetOtpStore.delete(normalizedEmail);
        return res.status(429).json({
          success: false,
          message: 'Too many failed attempts. Please request a new reset code.',
        });
      }
      return res.status(400).json({ success: false, message: 'Invalid reset code' });
    }

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();
    resetOtpStore.delete(normalizedEmail);

    res.status(200).json({
      success: true,
      message: 'Password reset successful! You can now sign in.',
    });
  } catch (error) {
    next(error);
  }
};