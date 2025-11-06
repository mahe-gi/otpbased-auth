import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, authorize, isSuperAdmin, isManagerOrAbove } from '../middleware/auth.middleware.js';
import { body, validationResult } from 'express-validator';
import { hashPassword } from '../utils/crypto.util.js';

const router = express.Router();
const prisma = new PrismaClient();

/**
 * @route   GET /users
 * @desc    Get all users (with role-based filtering)
 * @access  Private (Manager, SuperAdmin)
 */
router.get('/', authenticate, isManagerOrAbove, async (req, res) => {
  try {
    const { role, search, page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {};

    // SuperAdmin can see all users
    // Managers can see employees and telecallers only
    if (req.user.role === 'manager') {
      where.role = { in: ['employee', 'telecaller'] };
    }

    if (role) {
      where.role = role;
    }

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { email: { contains: search } },
      ];
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
        },
        skip,
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
      }),
      prisma.user.count({ where }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        users,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    console.error('Get Users Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users',
    });
  }
});

/**
 * @route   POST /users
 * @desc    Create new user
 * @access  Private (SuperAdmin only)
 */
router.post(
  '/',
  authenticate,
  isSuperAdmin,
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('role').isIn(['superadmin', 'manager', 'employee', 'telecaller']).withMessage('Invalid role'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          errors: errors.array(),
        });
      }

      const { name, email, role } = req.body;

      // Check if user already exists
      const existingUser = await prisma.user.findUnique({
        where: { email },
      });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: 'User with this email already exists',
        });
      }

      // Create user
      const user = await prisma.user.create({
        data: {
          name,
          email,
          role,
          isActive: true,
          createdById: req.user.id,
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          isActive: true,
          createdAt: true,
        },
      });

      // Log activity
      await prisma.activityLog.create({
        data: {
          userId: req.user.id,
          action: 'user_created',
          description: `Created user: ${user.email}`,
          entityType: 'User',
          entityId: user.id,
        },
      });

      res.status(201).json({
        success: true,
        message: 'User created successfully',
        data: { user },
      });
    } catch (error) {
      console.error('Create User Error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create user',
      });
    }
  }
);

/**
 * @route   PUT /users/:id
 * @desc    Update user
 * @access  Private (SuperAdmin only)
 */
router.put(
  '/:id',
  authenticate,
  isSuperAdmin,
  [
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
    body('role').optional().isIn(['superadmin', 'manager', 'employee', 'telecaller']).withMessage('Invalid role'),
    body('isActive').optional().isBoolean().withMessage('isActive must be boolean'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          errors: errors.array(),
        });
      }

      const { id } = req.params;
      const { name, role, isActive } = req.body;

      const user = await prisma.user.update({
        where: { id: parseInt(id) },
        data: {
          ...(name && { name }),
          ...(role && { role }),
          ...(isActive !== undefined && { isActive }),
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          isActive: true,
          updatedAt: true,
        },
      });

      // Log activity
      await prisma.activityLog.create({
        data: {
          userId: req.user.id,
          action: 'user_updated',
          description: `Updated user: ${user.email}`,
          entityType: 'User',
          entityId: user.id,
        },
      });

      res.status(200).json({
        success: true,
        message: 'User updated successfully',
        data: { user },
      });
    } catch (error) {
      console.error('Update User Error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update user',
      });
    }
  }
);

/**
 * @route   DELETE /users/:id
 * @desc    Delete user
 * @access  Private (SuperAdmin only)
 */
router.delete('/:id', authenticate, isSuperAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    // Prevent self-deletion
    if (parseInt(id) === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete your own account',
      });
    }

    const user = await prisma.user.delete({
      where: { id: parseInt(id) },
      select: {
        id: true,
        email: true,
      },
    });

    // Log activity
    await prisma.activityLog.create({
      data: {
        userId: req.user.id,
        action: 'user_deleted',
        description: `Deleted user: ${user.email}`,
        entityType: 'User',
        entityId: user.id,
      },
    });

    res.status(200).json({
      success: true,
      message: 'User deleted successfully',
    });
  } catch (error) {
    console.error('Delete User Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete user',
    });
  }
});

export default router;
