// controllers/imageController.js (COMPLETE UPDATED VERSION)
import path from 'path';
import catchAsync from '../utils/catchAsync.js';
import ApiError from '../utils/ApiError.js';
import ImageHistory from '../models/ImageHistory.js';
import aiHordeService from '../services/aiHordeService.js';
import backgroundRemovalService from '../services/backgroundRemovalService.js';
import enhancementService from '../services/enhancementService.js';
import imageToolsService from '../services/imageToolsService.js';
import { uploadFile, deleteLocalFile } from '../services/storageService.js';
import { deductCredits } from '../middleware/checkCredits.js'; // ✅ NEW IMPORT

const UPLOAD_PATH = process.env.UPLOAD_PATH || './uploads';


function resolveLocalPathFromResult(result) {
  if (!result) return null;
  if (result.imagePath) return result.imagePath;
  if (result.filePath) return result.filePath;
  if (result.fileName) return path.resolve(process.cwd(), UPLOAD_PATH, result.fileName);
  return null;
}

export const textToImage = catchAsync(async (req, res, next) => {
  const { prompt, settings } = req.body;

  if (!prompt) {
    return next(new ApiError('Prompt is required', 400));
  }

  const result = await aiHordeService.generateImage(prompt, settings || {});
  const localPath = result.imagePath;
  const useCloud = (process.env.USE_CLOUD_STORAGE || 'false').toLowerCase() === 'true';

  let finalImageUrl;

  if (useCloud) {
    const uploadRes = await uploadFile(localPath, { folder: 'generated' });
    finalImageUrl = uploadRes.url;
    await deleteLocalFile(localPath);
  } else {
    finalImageUrl = `/uploads/${result.fileName}`;
  }

  const history = await ImageHistory.create({
    user: req.user._id,
    operationType: 'text-to-image',
    processedImage: finalImageUrl,
    prompt,
    settings: {
      ...settings,
      seed: result.seed
    }
  });

  // ✅ DEDUCT CREDITS AFTER SUCCESSFUL OPERATION
  // await deductCredits(req);

  res.status(200).json({
    status: 'success',
    data: {
      image: finalImageUrl,
      seed: result.seed,
      historyId: history._id
    }
  });
});

export const removeBackground = catchAsync(async (req, res, next) => {
  if (!req.file) {
    return next(new ApiError('Please upload an image', 400));
  }

  const result = await backgroundRemovalService.removeBackground(req.file.path);
  const useCloud = (process.env.USE_CLOUD_STORAGE || 'false').toLowerCase() === 'true';

  let originalUrl;
  let processedUrl;

  if (useCloud) {
    const originalUpload = await uploadFile(req.file.path, {
      folder: 'background-removal/original',
    });

    const processedUpload = await uploadFile(result.outputPath, {
      folder: 'background-removal/processed',
    });

    originalUrl = originalUpload.secure_url || originalUpload.url;
    processedUrl = processedUpload.secure_url || processedUpload.url;

    await deleteLocalFile(req.file.path);
    await deleteLocalFile(result.outputPath);
  } else {
    originalUrl = `/uploads/${req.file.filename}`;
    processedUrl = `/uploads/${result.fileName}`;
  }

  await ImageHistory.create({
    user: req.user._id,
    operationType: 'background-removal',
    originalImage: originalUrl,
    processedImage: processedUrl,
  });

  // ✅ DEDUCT CREDITS AFTER SUCCESSFUL OPERATION
  await deductCredits(req);

  res.status(200).json({
    status: 'success',
    data: {
      original: originalUrl,
      processed: processedUrl,
    },
  });
});

export const enhanceImage = catchAsync(async (req, res, next) => {
  if (!req.file) return next(new ApiError('Please upload an image', 400));
  const scale = parseInt(req.body.scale, 10) || 2;

  const originalLocalPath = req.file.path;
  const result = await enhancementService.enhanceImage(originalLocalPath, scale);

  const processedLocalPath = resolveLocalPathFromResult(result);
  if (!processedLocalPath) throw new ApiError('Enhancement produced no file', 500);

  const useCloud = (process.env.USE_CLOUD_STORAGE || 'false').toLowerCase() === 'true';

  const originalUpload = await uploadFile(originalLocalPath, { folder: 'originals' });
  const enhancedUpload = await uploadFile(processedLocalPath, { folder: 'enhanced' });

  if (useCloud) {
    await deleteLocalFile(originalLocalPath);
    await deleteLocalFile(processedLocalPath);
  }

  const history = await ImageHistory.create({
    user: req.user._id,
    operationType: 'enhancement',
    originalImage: originalUpload.url,
    processedImage: enhancedUpload.url,
    settings: { scale }
  });

  // ✅ DEDUCT CREDITS AFTER SUCCESSFUL OPERATION
  await deductCredits(req);

  res.status(200).json({
    status: 'success',
    data: {
      original: originalUpload.url,
      enhanced: enhancedUpload.url,
      originalSize: result.originalSize,
      newSize: result.newSize,
      historyId: history._id
    }
  });
});

export const resizeImage = catchAsync(async (req, res, next) => {
  if (!req.file) return next(new ApiError('Please upload an image', 400));
  const { width, height } = req.body;
  if (!width && !height) return next(new ApiError('Width or height is required', 400));

  const originalLocalPath = req.file.path;
  const w = width ? parseInt(width, 10) : null;
  const h = height ? parseInt(height, 10) : null;

  // Validate dimensions
  if ((w !== null && (isNaN(w) || w <= 0)) || (h !== null && (isNaN(h) || h <= 0))) {
    return next(new ApiError('Dimensions must be positive numbers', 400));
  }

  const result = await imageToolsService.resizeImage(originalLocalPath, w, h);

  const processedLocalPath = resolveLocalPathFromResult(result);
  if (!processedLocalPath) throw new ApiError('Resize produced no file', 500);

  const useCloud = (process.env.USE_CLOUD_STORAGE || 'false').toLowerCase() === 'true';

  const originalUpload = await uploadFile(originalLocalPath, { folder: 'originals' });
  const processedUpload = await uploadFile(processedLocalPath, { folder: 'resized' });

  if (useCloud) {
    await deleteLocalFile(originalLocalPath);
    await deleteLocalFile(processedLocalPath);
  }

  const history = await ImageHistory.create({
    user: req.user._id,
    operationType: 'resize',
    originalImage: originalUpload.url,
    processedImage: processedUpload.url,
    settings: { width: w, height: h }
  });

  // ✅ DEDUCT CREDITS AFTER SUCCESSFUL OPERATION
  await deductCredits(req);

  res.status(200).json({
    status: 'success',
    data: {
      original: originalUpload.url,
      processed: processedUpload.url,
      historyId: history._id
    }
  });
});

export const cropImage = catchAsync(async (req, res, next) => {
  if (!req.file) return next(new ApiError('Please upload an image', 400));
  const { left, top, width, height } = req.body;
  
  if ([left, top, width, height].some((v) => v === undefined)) {
    return next(new ApiError('left, top, width and height are required', 400));
  }

  const originalLocalPath = req.file.path;

  // Parse and validate crop parameters
  const l = parseInt(left, 10);
  const t = parseInt(top, 10);
  const w = parseInt(width, 10);
  const h = parseInt(height, 10);

  if ([l, t, w, h].some(isNaN)) {
    return next(new ApiError('All crop values must be valid integers', 400));
  }

  // The service will validate bounds
  const result = await imageToolsService.cropImage(originalLocalPath, l, t, w, h);

  const processedLocalPath = resolveLocalPathFromResult(result);
  if (!processedLocalPath) throw new ApiError('Crop produced no file', 500);

  const useCloud = (process.env.USE_CLOUD_STORAGE || 'false').toLowerCase() === 'true';

  const originalUpload = await uploadFile(originalLocalPath, { folder: 'originals' });
  const processedUpload = await uploadFile(processedLocalPath, { folder: 'cropped' });

  if (useCloud) {
    await deleteLocalFile(originalLocalPath);
    await deleteLocalFile(processedLocalPath);
  }

  const history = await ImageHistory.create({
    user: req.user._id,
    operationType: 'crop',
    originalImage: originalUpload.url,
    processedImage: processedUpload.url,
    settings: { left: l, top: t, width: w, height: h }
  });

  // ✅ DEDUCT CREDITS AFTER SUCCESSFUL OPERATION
  await deductCredits(req);

  res.status(200).json({
    status: 'success',
    data: {
      original: originalUpload.url,
      processed: processedUpload.url,
      historyId: history._id
    }
  });
});

export const convertFormat = catchAsync(async (req, res, next) => {
  if (!req.file) return next(new ApiError('Please upload an image', 400));
  const { format, quality } = req.body;
  
  if (!format) return next(new ApiError('Format is required', 400));

  const originalLocalPath = req.file.path;

  // Parse quality (default to 92 if not provided)
  const qualityValue = quality ? parseInt(quality, 10) : 92;

  const result = await imageToolsService.convertFormat(
    originalLocalPath, 
    format, 
    qualityValue
  );

  const processedLocalPath = resolveLocalPathFromResult(result);
  if (!processedLocalPath) throw new ApiError('Conversion produced no file', 500);

  const useCloud = (process.env.USE_CLOUD_STORAGE || 'false').toLowerCase() === 'true';

  const originalUpload = await uploadFile(originalLocalPath, { folder: 'originals' });
  const processedUpload = await uploadFile(processedLocalPath, { folder: 'converted' });

  if (useCloud) {
    await deleteLocalFile(originalLocalPath);
    await deleteLocalFile(processedLocalPath);
  }

  const history = await ImageHistory.create({
    user: req.user._id,
    operationType: 'convert',
    originalImage: originalUpload.url,
    processedImage: processedUpload.url,
    settings: { format, quality: qualityValue }
  });

  // ✅ DEDUCT CREDITS AFTER SUCCESSFUL OPERATION
  await deductCredits(req);

  res.status(200).json({
    status: 'success',
    data: {
      original: originalUpload.url,
      processed: processedUpload.url,
      historyId: history._id
    }
  });
});