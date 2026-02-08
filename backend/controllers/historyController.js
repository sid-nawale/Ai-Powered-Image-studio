// controllers/historyController.js
import catchAsync from '../utils/catchAsync.js';
import ApiError from '../utils/ApiError.js';
import ImageHistory from '../models/ImageHistory.js';

export const getHistory = catchAsync(async (req, res, next) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 20;
  const skip = (page - 1) * limit;

  const history = await ImageHistory.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await ImageHistory.countDocuments({ user: req.user._id });

  res.status(200).json({
    status: 'success',
    results: history.length,
    data: {
      history,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total
      }
    }
  });
});

export const deleteHistoryItem = catchAsync(async (req, res, next) => {
  const historyItem = await ImageHistory.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!historyItem) return next(new ApiError('History item not found', 404));
  res.status(204).json({ status: 'success', data: null });
});
