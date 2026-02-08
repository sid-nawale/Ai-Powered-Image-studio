// routes/imageRoutes.js (UPDATED with credit checking)
import express from 'express';
import {
  textToImage,
  removeBackground,
  enhanceImage,
  resizeImage,
  cropImage,
  convertFormat
} from '../controllers/imageController.js';
import { protect } from '../middleware/auth.js';
import { checkCredits, attachCreditInfo } from '../middleware/checkCredits.js';
import upload from '../middleware/upload.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

// Apply credit info middleware to all routes
router.use(attachCreditInfo);

// Text to Image - 5 credits
router.post(
  '/text-to-image',
  checkCredits('text-to-image'),
  textToImage
);

// Background Removal - 2 credits
router.post(
  '/remove-background',
  upload.single('image'),
  checkCredits('background-removal'),
  removeBackground
);

// Enhance Image - 3 credits
router.post(
  '/enhance',
  upload.single('image'),
  checkCredits('enhancement'),
  enhanceImage
);

// Resize Image - 1 credit
router.post(
  '/resize',
  upload.single('image'),
  checkCredits('resize'),
  resizeImage
);

// Crop Image - 1 credit
router.post(
  '/crop',
  upload.single('image'),
  checkCredits('crop'),
  cropImage
);

// Convert Format - 1 credit
router.post(
  '/convert',
  upload.single('image'),
  checkCredits('convert'),
  convertFormat
);

export default router;