// middleware/checkCredits.js
import ApiError from '../utils/ApiError.js';
import User from '../models/User.js';
import { getOperationCost } from '../config/creditPackages.js';

/**
 * Middleware to check if user has sufficient credits for an operation
 * Attach operation type to request in route definition
 * 
 * Usage:
 * router.post('/text-to-image', checkCredits('text-to-image'), textToImage);
 */
export const checkCredits = (operationType) => {
  return async (req, res, next) => {
    try {
      const requiredCredits = getOperationCost(operationType);

      // If operation is free (0 credits), skip check
      if (requiredCredits === 0) {
        return next();
      }

      // Get fresh user data to ensure credits are up-to-date
      const user = await User.findById(req.user._id);
      
      if (!user) {
        return next(new ApiError('User not found', 404));
      }

      const currentCredits = user.credits || 0;

      // Check if user has enough credits
      if (currentCredits < requiredCredits) {
        return res.status(402).json({
          status: 'fail',
          message: 'Insufficient credits',
          data: {
            required: requiredCredits,
            current: currentCredits,
            needed: requiredCredits - currentCredits,
            operation: operationType
          }
        });
      }

      // Store operation details for later deduction
      req.creditCheck = {
        operationType,
        cost: requiredCredits,
        userIdForDeduction: user._id
      };

      next();
    } catch (error) {
      next(error);
    }
  };
};

/**
 * Middleware to deduct credits after successful operation
 * Call this after the operation completes successfully
 * 
 * Usage: Add this to the end of your controller after successful operation
 * await deductCredits(req);
 */
export const deductCredits = async (req) => {
  if (!req.creditCheck) {
    return; // No credit check was performed
  }

  const { cost, userIdForDeduction } = req.creditCheck;

  if (cost === 0) {
    return; // Free operation
  }

  // Deduct credits from user
  const user = await User.findById(userIdForDeduction);
  if (user) {
    user.credits = Math.max(0, (user.credits || 0) - cost);
    await user.save();
    
    // Update req.user for response
    if (req.user && req.user._id.toString() === user._id.toString()) {
      req.user.credits = user.credits;
    }
  }
};

/**
 * Middleware to attach credit cost info to response
 * Use this to inform users about credit usage
 */
export const attachCreditInfo = (req, res, next) => {
  const originalJson = res.json.bind(res);

  res.json = function(data) {
    if (req.creditCheck && data.status === 'success') {
      data.creditInfo = {
        cost: req.creditCheck.cost,
        operation: req.creditCheck.operationType,
        remainingCredits: req.user?.credits || 0
      };
    }
    return originalJson(data);
  };

  next();
};

/**
 * Helper function to check credits without middleware
 * Useful for internal checks
 */
export const hasEnoughCredits = async (userId, operationType) => {
  const requiredCredits = getOperationCost(operationType);
  
  if (requiredCredits === 0) {
    return { hasCredits: true, required: 0, current: 0 };
  }

  const user = await User.findById(userId);
  const currentCredits = user?.credits || 0;

  return {
    hasCredits: currentCredits >= requiredCredits,
    required: requiredCredits,
    current: currentCredits,
    needed: Math.max(0, requiredCredits - currentCredits)
  };
};