import express from 'express';
import {
  createRental,
  getRentals,
  getRentalById,
  updateRental,
  deleteRental,
  getRentalStats,
} from '../controllers/rentalController';
import { authenticate } from '../middleware/auth';
import { validateRequest } from '../middleware/validation';
import {
  createRentalSchema,
  updateRentalSchema,
  getRentalsSchema,
} from '../validators/rental';
import { generalLimiter } from '../middleware/rateLimiter';

const router = express.Router();

// Apply authentication middleware to all rental routes
router.use(authenticate);

// Apply rate limiting
router.use(generalLimiter);

/**
 * @route   POST /api/rentals
 * @desc    Create new rental(s)
 * @access  Private
 */
router.post(
  '/',
  validateRequest(createRentalSchema),
  createRental
);

/**
 * @route   GET /api/rentals
 * @desc    Get rentals with filtering, pagination, and search
 * @access  Private
 */
router.get(
  '/',
  validateRequest(getRentalsSchema, 'query'),
  getRentals
);

/**
 * @route   GET /api/rentals/stats
 * @desc    Get rental statistics
 * @access  Private
 */
router.get('/stats', getRentalStats);

/**
 * @route   GET /api/rentals/:id
 * @desc    Get rental by ID
 * @access  Private
 */
router.get('/:id', getRentalById);

/**
 * @route   PUT /api/rentals/:id
 * @desc    Update rental
 * @access  Private
 */
router.put(
  '/:id',
  validateRequest(updateRentalSchema),
  updateRental
);

/**
 * @route   DELETE /api/rentals/:id
 * @desc    Delete rental
 * @access  Private
 */
router.delete('/:id', deleteRental);

export default router;
