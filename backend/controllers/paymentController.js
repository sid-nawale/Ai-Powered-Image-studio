// controllers/paymentController.js
import Razorpay from 'razorpay';
import crypto from 'crypto';
import catchAsync from '../utils/catchAsync.js';
import ApiError from '../utils/ApiError.js';
import Payment from '../models/Payment.js';
import User from '../models/User.js';
import { getPackageById, getAllPackages, isValidPackageId } from '../config/creditPackages.js';

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

/**
 * GET /api/payments/packages
 * Get all available credit packages
 */
export const getCreditPackages = catchAsync(async (req, res) => {
  const packages = getAllPackages();
  
  res.status(200).json({
    status: 'success',
    data: { packages }
  });
});

/**
 * POST /api/payments/create-order
 * Create a Razorpay order for purchasing credits
 * Body: { packageId: 'starter' | 'popular' | 'value' | 'premium' }
 */
export const createOrder = catchAsync(async (req, res, next) => {
  const { packageId } = req.body;

  // Validate package
  if (!packageId || !isValidPackageId(packageId)) {
    return next(new ApiError('Invalid package ID', 400));
  }

  const creditPackage = getPackageById(packageId);

  // Create Razorpay order
  const shortReceipt = `rcpt_${Date.now().toString().slice(-10)}`;

  const orderOptions = {
    amount: creditPackage.amount, // amount in paise
    currency: creditPackage.currency,
    receipt: shortReceipt,
    notes: {
      userId: req.user._id.toString(),
      packageId: creditPackage.id,
      credits: creditPackage.credits,
      userEmail: req.user.email,
      userName: req.user.name
    }
  };

  let razorpayOrder;
  try {
    razorpayOrder = await razorpay.orders.create(orderOptions);
  } catch (err) {
    const message =
      err?.error?.description ||
      err?.error?.reason ||
      err?.message ||
      'Razorpay order creation failed';
    console.error('Razorpay order error:', message, err?.error || err);
    return next(new ApiError(message, err?.statusCode || 500));
  }

  // Save payment record in database
  const payment = await Payment.create({
    user: req.user._id,
    orderId: razorpayOrder.id,
    amount: creditPackage.amount,
    currency: creditPackage.currency,
    credits: creditPackage.credits,
    status: 'created',
    packageId: creditPackage.id,
    packageName: creditPackage.name,
    metadata: {
      razorpayOrderId: razorpayOrder.id,
      receipt: razorpayOrder.receipt
    }
  });

  res.status(201).json({
    status: 'success',
    data: {
      orderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      credits: creditPackage.credits,
      packageName: creditPackage.name,
      paymentId: payment._id,
      // Send Razorpay key for frontend
      razorpayKeyId: process.env.RAZORPAY_KEY_ID
    }
  });
});

/**
 * POST /api/payments/verify
 * Verify Razorpay payment signature and add credits to user
 * Body: { orderId, paymentId, signature }
 */
export const verifyPayment = catchAsync(async (req, res, next) => {
  const { orderId, paymentId, signature } = req.body;

  if (!orderId || !paymentId || !signature) {
    return next(new ApiError('Missing payment verification details', 400));
  }

  // Find payment record
  const payment = await Payment.findOne({ orderId, user: req.user._id });
  if (!payment) {
    return next(new ApiError('Payment record not found', 404));
  }

  // Verify signature
  const generatedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  if (generatedSignature !== signature) {
    // Mark payment as failed
    payment.status = 'failed';
    payment.failureReason = 'Invalid signature';
    await payment.save();

    return next(new ApiError('Payment verification failed', 400));
  }

  // Signature is valid - fetch payment details from Razorpay
  const razorpayPayment = await razorpay.payments.fetch(paymentId);

  // Check if payment is captured
  if (razorpayPayment.status !== 'captured') {
    payment.status = 'failed';
    payment.failureReason = `Payment status: ${razorpayPayment.status}`;
    await payment.save();

    return next(new ApiError('Payment not captured', 400));
  }

  // Update payment record
  payment.paymentId = paymentId;
  payment.signature = signature;
  payment.status = 'success';
  payment.metadata = {
    ...payment.metadata,
    razorpayPayment: {
      id: razorpayPayment.id,
      method: razorpayPayment.method,
      email: razorpayPayment.email,
      contact: razorpayPayment.contact,
      capturedAt: razorpayPayment.captured_at
    }
  };
  await payment.save();

  // Add credits to user
  const user = await User.findById(req.user._id);
  user.credits = (user.credits || 0) + payment.credits;
  await user.save();

  res.status(200).json({
    status: 'success',
    message: 'Payment verified successfully',
    data: {
      paymentId: payment._id,
      creditsAdded: payment.credits,
      totalCredits: user.credits,
      transactionId: paymentId
    }
  });
});

/**
 * GET /api/payments/history
 * Get user's payment history
 */
export const getPaymentHistory = catchAsync(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 20;
  const skip = (page - 1) * limit;

  const payments = await Payment.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .select('-signature -metadata');

  const total = await Payment.countDocuments({ user: req.user._id });

  res.status(200).json({
    status: 'success',
    results: payments.length,
    data: {
      payments,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total
      }
    }
  });
});

/**
 * POST /api/payments/webhook
 * Handle Razorpay webhooks (for automated payment updates)
 */
export const handleWebhook = catchAsync(async (req, res, next) => {
  // Verify webhook signature
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const receivedSignature = req.headers['x-razorpay-signature'];

  const webhookBody = JSON.stringify(req.body);
  
  const expectedSignature = crypto
    .createHmac('sha256', webhookSecret)
    .update(webhookBody)
    .digest('hex');

  if (receivedSignature !== expectedSignature) {
    return next(new ApiError('Invalid webhook signature', 400));
  }

  const event = req.body.event;
  const payloadData = req.body.payload.payment.entity;

  // Handle different webhook events
  switch (event) {
    case 'payment.captured':
      await handlePaymentCaptured(payloadData);
      break;
    case 'payment.failed':
      await handlePaymentFailed(payloadData);
      break;
    case 'order.paid':
      console.log('Order paid event received:', payloadData.id);
      break;
    default:
      console.log('Unhandled webhook event:', event);
  }

  res.status(200).json({ status: 'success', message: 'Webhook processed' });
});

/**
 * Helper: Handle payment.captured webhook
 */
async function handlePaymentCaptured(paymentData) {
  const orderId = paymentData.order_id;
  const paymentId = paymentData.id;

  const payment = await Payment.findOne({ orderId });
  if (!payment || payment.status === 'success') {
    return; // Already processed
  }

  payment.paymentId = paymentId;
  payment.status = 'success';
  payment.metadata = {
    ...payment.metadata,
    webhookProcessed: true,
    capturedAt: new Date()
  };
  await payment.save();

  // Add credits to user
  const user = await User.findById(payment.user);
  if (user) {
    user.credits = (user.credits || 0) + payment.credits;
    await user.save();
  }
}

/**
 * Helper: Handle payment.failed webhook
 */
async function handlePaymentFailed(paymentData) {
  const orderId = paymentData.order_id;
  const paymentId = paymentData.id;

  const payment = await Payment.findOne({ orderId });
  if (!payment) return;

  payment.paymentId = paymentId;
  payment.status = 'failed';
  payment.failureReason = paymentData.error_description || 'Payment failed';
  payment.metadata = {
    ...payment.metadata,
    webhookProcessed: true,
    failedAt: new Date()
  };
  await payment.save();
}

/**
 * GET /api/payments/stats
 * Get user's payment statistics
 */
export const getPaymentStats = catchAsync(async (req, res) => {
  const userId = req.user._id;

  const stats = await Payment.aggregate([
    { $match: { user: userId, status: 'success' } },
    {
      $group: {
        _id: null,
        totalSpent: { $sum: '$amount' },
        totalCredits: { $sum: '$credits' },
        totalTransactions: { $sum: 1 }
      }
    }
  ]);

  const result = stats[0] || {
    totalSpent: 0,
    totalCredits: 0,
    totalTransactions: 0
  };

  res.status(200).json({
    status: 'success',
    data: {
      totalSpent: result.totalSpent,
      totalSpentDisplay: `₹${(result.totalSpent / 100).toFixed(2)}`,
      totalCreditsPurchased: result.totalCredits,
      totalTransactions: result.totalTransactions,
      currentCredits: req.user.credits
    }
  });
});
