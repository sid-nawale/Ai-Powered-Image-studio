// routes/paymentRoutes.js
import express from 'express';
import {
  getCreditPackages,
  createOrder,
  verifyPayment,
  getPaymentHistory,
  handleWebhook,
  getPaymentStats
} from '../controllers/paymentController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Public route for webhook (no auth required)
router.post('/webhook', handleWebhook);

// Get available credit packages (can be public or protected)
router.get('/packages', getCreditPackages);

// Protected routes - require authentication
router.use(protect);

router.post('/create-order', createOrder);
router.post('/verify', verifyPayment);
router.get('/history', getPaymentHistory);
router.get('/stats', getPaymentStats);

export default router;