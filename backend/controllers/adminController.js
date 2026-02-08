// controllers/adminController.js
import catchAsync from '../utils/catchAsync.js';
import ApiError from '../utils/ApiError.js';
import User from '../models/User.js';
import ImageHistory from '../models/ImageHistory.js';

/**
 * GET /api/admin/users
 * Query: page, limit, search (name/email)
 */
export const getUsers = catchAsync(async (req, res, next) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 50;
  const skip = (page - 1) * limit;
  const search = req.query.search ? req.query.search.trim() : null;

  const filter = {};
  if (search) {
    filter.$or = [
      { name: new RegExp(search, 'i') },
      { email: new RegExp(search, 'i') }
    ];
  }

  const users = await User.find(filter).select('-password').skip(skip).limit(limit).sort({ createdAt: -1 });
  const total = await User.countDocuments(filter);

  res.status(200).json({
    status: 'success',
    results: users.length,
    data: { users, pagination: { page, limit, totalPages: Math.ceil(total / limit), total } }
  });
});

export const getUserById = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.params.id).select('-password');
  if (!user) return next(new ApiError('User not found', 404));
  res.status(200).json({ status: 'success', data: { user } });
});

export const updateUser = catchAsync(async (req, res, next) => {
  const allowed = ['name', 'email', 'role', 'credits'];
  const updates = {};
  for (const k of allowed) if (req.body[k] !== undefined) updates[k] = req.body[k];

  const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true }).select('-password');
  if (!user) return next(new ApiError('User not found', 404));
  res.status(200).json({ status: 'success', data: { user } });
});

export const deleteUser = catchAsync(async (req, res, next) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return next(new ApiError('User not found', 404));
  // Optionally: cascade delete histories or mark as removed
  await ImageHistory.deleteMany({ user: req.params.id });
  res.status(204).json({ status: 'success', data: null });
});

export const addCredits = catchAsync(async (req, res, next) => {
  const credits = parseInt(req.body.credits, 10);
  if (Number.isNaN(credits)) return next(new ApiError('credits must be a number', 400));

  const user = await User.findById(req.params.id);
  if (!user) return next(new ApiError('User not found', 404));
  user.credits = (user.credits || 0) + credits;
  await user.save();
  res.status(200).json({ status: 'success', data: { user: { id: user._id, credits: user.credits } } });
});

/**
 * Basic stats for admin dashboard
 */
export const getStats = catchAsync(async (req, res, next) => {
  const totalUsers = await User.countDocuments();
  const totalImages = await ImageHistory.countDocuments();
  const imagesByType = await ImageHistory.aggregate([
    { $group: { _id: '$operationType', count: { $sum: 1 } } }
  ]);

  res.status(200).json({
    status: 'success',
    data: { totalUsers, totalImages, imagesByType }
  });
});
