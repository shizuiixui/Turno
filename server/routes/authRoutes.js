import express from 'express';
import {
  register,
  verifyOTP,
  resendOTP,
  login,
  updateProfile,
  changePassword,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', register);
router.post('/verify-otp', verifyOTP);
router.post('/resend-otp', resendOTP);
router.post('/login', login);

router.put('/profile', protect, updateProfile);
router.put('/password', protect, changePassword);

export default router;