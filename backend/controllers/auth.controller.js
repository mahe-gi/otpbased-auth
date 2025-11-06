import { PrismaClient } from '@prisma/client';
import { body, validationResult } from 'express-validator';
import { generateOTP, hashOTP, compareOTP } from '../utils/crypto.util.js';
import { generateToken } from '../utils/jwt.util.js';
import { sendOTPEmail } from '../services/email.service.js';
import { OTP_CONFIG } from '../config/jwt.config.js';

const prisma = new PrismaClient();

/**
 * Request OTP - Send OTP to user's email
 * POST /auth/request-otp
 */
export const requestOTP = [
  // Validation
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),

  async (req, res) => {
    try {
      // Check validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array(),
        });
      }

      const { email } = req.body;

      // Check if user exists and is active
      const user = await prisma.user.findUnique({
        where: { email },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          isActive: true,
        },
      });

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'No account found with this email address',
        });
      }

      if (!user.isActive) {
        return res.status(403).json({
          success: false,
          message: 'Your account has been deactivated. Please contact support.',
        });
      }

      // Generate OTP
      const otp = generateOTP();
      const otpHash = await hashOTP(otp);

      // Calculate expiry time
      const expiresAt = new Date();
      expiresAt.setMinutes(expiresAt.getMinutes() + OTP_CONFIG.expiryMinutes);

      // Delete any existing unverified OTPs for this email
      await prisma.oTP.deleteMany({
        where: {
          email,
          verified: false,
        },
      });

      // Store hashed OTP in database
      await prisma.oTP.create({
        data: {
          email,
          otpHash,
          expiresAt,
          verified: false,
        },
      });

      // Send OTP via email (Amazon SES)
      try {
        await sendOTPEmail(email, otp);
      } catch (emailError) {
        console.error('Email sending failed:', emailError);
        return res.status(500).json({
          success: false,
          message: 'Failed to send OTP email. Please try again later.',
        });
      }

      // Log activity
      await prisma.activityLog.create({
        data: {
          userId: user.id,
          action: 'login',
          description: 'OTP requested for login',
        },
      });

      res.status(200).json({
        success: true,
        message: `OTP has been sent to ${email}. Please check your inbox.`,
        expiresIn: OTP_CONFIG.expiryMinutes,
      });
    } catch (error) {
      console.error('Request OTP Error:', error);
      res.status(500).json({
        success: false,
        message: 'An error occurred while processing your request',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined,
      });
    }
  },
];

/**
 * Verify OTP - Validate OTP and generate JWT token
 * POST /auth/verify-otp
 */
export const verifyOTP = [
  // Validation
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  body('otp')
    .isLength({ min: 6, max: 6 })
    .isNumeric()
    .withMessage('OTP must be a 6-digit number'),

  async (req, res) => {
    try {
      // Check validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array(),
        });
      }

      const { email, otp } = req.body;

      // Find the most recent unverified OTP for this email
      const otpRecord = await prisma.oTP.findFirst({
        where: {
          email,
          verified: false,
        },
        orderBy: {
          createdAt: 'desc',
        },
      });

      if (!otpRecord) {
        return res.status(400).json({
          success: false,
          message: 'No valid OTP found. Please request a new OTP.',
        });
      }

      // Check if OTP has expired
      if (new Date() > otpRecord.expiresAt) {
        await prisma.oTP.delete({ where: { id: otpRecord.id } });
        return res.status(400).json({
          success: false,
          message: 'OTP has expired. Please request a new one.',
        });
      }

      // Verify OTP
      const isValid = await compareOTP(otp, otpRecord.otpHash);

      if (!isValid) {
        return res.status(401).json({
          success: false,
          message: 'Invalid OTP. Please try again.',
        });
      }

      // Mark OTP as verified
      await prisma.oTP.update({
        where: { id: otpRecord.id },
        data: { verified: true },
      });

      // Get user details
      const user = await prisma.user.findUnique({
        where: { email },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          isActive: true,
          createdAt: true,
        },
      });

      if (!user || !user.isActive) {
        return res.status(403).json({
          success: false,
          message: 'Account is not active',
        });
      }

      // Generate JWT token
      const token = generateToken(user);

      // Log successful login
      await prisma.activityLog.create({
        data: {
          userId: user.id,
          action: 'login',
          description: 'Successful login via OTP verification',
        },
      });

      // Clean up old verified OTPs for this email (optional)
      await prisma.oTP.deleteMany({
        where: {
          email,
          verified: true,
          createdAt: {
            lt: new Date(Date.now() - 24 * 60 * 60 * 1000), // older than 24 hours
          },
        },
      });

      res.status(200).json({
        success: true,
        message: 'Login successful',
        data: {
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
          },
          token,
        },
      });
    } catch (error) {
      console.error('Verify OTP Error:', error);
      res.status(500).json({
        success: false,
        message: 'An error occurred while verifying OTP',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined,
      });
    }
  },
];

/**
 * Logout - Invalidate session (optional, mainly client-side token deletion)
 * POST /auth/logout
 */
export const logout = async (req, res) => {
  try {
    const userId = req.user?.id;

    if (userId) {
      // Log logout activity
      await prisma.activityLog.create({
        data: {
          userId,
          action: 'logout',
          description: 'User logged out',
        },
      });
    }

    res.status(200).json({
      success: true,
      message: 'Logout successful',
    });
  } catch (error) {
    console.error('Logout Error:', error);
    res.status(500).json({
      success: false,
      message: 'An error occurred during logout',
    });
  }
};

/**
 * Get current user profile
 * GET /auth/me
 */
export const getCurrentUser = async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.status(200).json({
      success: true,
      data: { user },
    });
  } catch (error) {
    console.error('Get Current User Error:', error);
    res.status(500).json({
      success: false,
      message: 'An error occurred while fetching user data',
    });
  }
};
