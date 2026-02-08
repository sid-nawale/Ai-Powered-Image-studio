// middleware/auth.js
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import dotenv from 'dotenv';
dotenv.config();

export const protect = async (req, res, next) => {
  let token;
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) token = authHeader.split(' ')[1];

  if (!token) return next(new ApiError('Not authorized to access this route', 401));

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) return next(new ApiError('User not found', 404));
    req.user = user;
    next();
  } catch (err) {
    return next(new ApiError('Not authorized to access this route', 401));
  }
};

/**
 * restrictTo(...roles) middleware
 * e.g. restrictTo('admin')
 */
export const restrictTo = (...roles) => (req, res, next) => {
  if (!req.user) return next(new ApiError('Not authenticated', 401));
  if (!roles.includes(req.user.role)) {
    return next(new ApiError('Forbidden: insufficient permissions', 403));
  }
  next();
};
