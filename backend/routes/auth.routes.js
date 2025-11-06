import express from 'express';
import {
  requestOTP,
  verifyOTP,
  logout,
  getCurrentUser,
} from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = express.Router();

/**
 * @route   POST /auth/request-otp
 * @desc    Request OTP for email-based login
 * @access  Public
 * @body    { email: string }
 */
router.post('/request-otp', requestOTP);

/**
 * @route   POST /auth/verify-otp
 * @desc    Verify OTP and login (returns JWT token)
 * @access  Public
 * @body    { email: string, otp: string }
 */
router.post('/verify-otp', verifyOTP);

/**
 * @route   POST /auth/logout
 * @desc    Logout user (optional activity logging)
 * @access  Private
 */
router.post('/logout', authenticate, logout);

/**
 * @route   GET /auth/me
 * @desc    Get current authenticated user
 * @access  Private
 */
router.get('/me', authenticate, getCurrentUser);

export default router;
