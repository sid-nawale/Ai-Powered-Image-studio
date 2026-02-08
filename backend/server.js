// server.js (UPDATED - Add payment routes)
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import compression from 'compression';
import morgan from 'morgan';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

dotenv.config();

import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import imageRoutes from './routes/imageRoutes.js';
import historyRoutes from './routes/historyRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js'; // ✅ NEW: Payment routes
import ApiError from './utils/ApiError.js';

const app = express();

/* -------------------- DB -------------------- */
connectDB();

/* -------------------- SECURITY -------------------- */
app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(compression());
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('combined'));
}

/* -------------------- RATE LIMIT -------------------- */
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX, 10) || 100,
  standardHeaders: true,
  legacyHeaders: false
});
app.use('/api/', limiter);

/* -------------------- BODY -------------------- */
const BODY_LIMIT = process.env.BODY_LIMIT || '10mb';
app.use(express.json({ limit: BODY_LIMIT }));
app.use(express.urlencoded({ extended: true, limit: BODY_LIMIT }));

/* -------------------- UPLOADS (CRITICAL FIX) -------------------- */
const UPLOAD_PATH = process.env.UPLOAD_PATH || './uploads';
const uploadsAbsolutePath = path.resolve(process.cwd(), UPLOAD_PATH);

// Ensure uploads directory exists
if (!fs.existsSync(uploadsAbsolutePath)) {
  fs.mkdirSync(uploadsAbsolutePath, { recursive: true });
  console.log(`📁 Created uploads folder: ${uploadsAbsolutePath}`);
}

// Serve uploads statically
app.use('/uploads', express.static(uploadsAbsolutePath));

/* -------------------- ROUTES -------------------- */
app.use('/api/auth', authRoutes);
app.use('/api/images', imageRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/payments', paymentRoutes); // ✅ NEW: Payment routes

/* -------------------- HEALTH -------------------- */
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    uptime: process.uptime(),
    razorpayConfigured: !!(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET)
  });
});

/* -------------------- 404 -------------------- */
app.all('*', (req, res, next) =>
  next(new ApiError(`Can't find ${req.originalUrl} on this server!`, 404))
);

/* -------------------- ERROR HANDLER -------------------- */
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;

  const payload = {
    status: err.status || (statusCode >= 500 ? 'error' : 'fail'),
    message: err.message || 'Internal Server Error'
  };

  if (process.env.NODE_ENV === 'development' && err.stack) {
    payload.stack = err.stack;
  }

  res.status(statusCode).json(payload);
});

/* -------------------- START -------------------- */
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(
    `🚀 Server running in ${process.env.NODE_ENV || 'development'} on port ${PORT}`
  );
  console.log(`💳 Razorpay: ${process.env.RAZORPAY_KEY_ID ? 'Configured ✅' : 'Not configured ❌'}`);
});