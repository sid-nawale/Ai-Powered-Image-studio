// services/enhancementService.js
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
import sharp from 'sharp';
import ApiError from '../utils/ApiError.js';

const UPLOAD_PATH = process.env.UPLOAD_PATH || './uploads';

function ensureUploadPath() {
  if (!fs.existsSync(UPLOAD_PATH)) fs.mkdirSync(UPLOAD_PATH, { recursive: true });
}

function statFileSize(filePath) {
  try {
    const st = fs.statSync(filePath);
    return st.size || null;
  } catch (e) {
    return null;
  }
}

class EnhancementService {
  async enhanceImage(inputPath, scale = 2) {
    ensureUploadPath();

    if (!fs.existsSync(inputPath)) {
      throw new ApiError('Input file not found', 500);
    }

    let metadata;
    try {
      metadata = await sharp(inputPath).metadata();
    } catch (err) {
      throw new ApiError(`Failed to read image metadata: ${err.message}`, 500);
    }

    const origW = metadata.width || null;
    const origH = metadata.height || null;
    const newW = origW ? Math.round(origW * scale) : null;
    const newH = origH ? Math.round(origH * scale) : null;

    const outputFileName = `enhanced-${Date.now()}.png`;
    const outputPath = path.join(UPLOAD_PATH, outputFileName);

    // Optional external upscaler hook
    if ((process.env.USE_REALESRGAN || 'false').toLowerCase() === 'true') {
      try {
        const pyScript = path.resolve(process.cwd(), 'tools', 'realesrgan_upscale.py');
        if (!fs.existsSync(pyScript)) {
          throw new ApiError('Real-ESRGAN wrapper script not found at tools/realesrgan_upscale.py', 500);
        }

        const result = spawnSync('python3', [pyScript, inputPath, String(scale), outputPath], {
          stdio: 'pipe',
          encoding: 'utf-8',
          maxBuffer: 50 * 1024 * 1024,
        });

        if (result.status !== 0) {
          const errMsg = result.stderr || result.stdout || 'Unknown error from external upscaler';
          throw new ApiError(`External upscaler failed: ${errMsg}`, 500);
        }

        if (!fs.existsSync(outputPath)) {
          throw new ApiError('External upscaler did not produce an output file', 500);
        }

        const producedMeta = await sharp(outputPath).metadata();
        return {
          outputPath,
          fileName: outputFileName,
          originalSize: { width: origW, height: origH },
          newSize: { width: producedMeta.width, height: producedMeta.height },
          fileSize: statFileSize(outputPath),
        };
      } catch (err) {
        if (err instanceof ApiError) throw err;
        throw new ApiError(`External upscaler error: ${err.message}`, 500);
      }
    }

    // Default Sharp pipeline
    try {
      let transformer = sharp(inputPath).withMetadata();

      if (newW && newH) {
        transformer = transformer.resize(newW, newH, {
          kernel: sharp.kernel.lanczos3,
          fit: 'inside',
          withoutEnlargement: false,
        });
      }

      // sharpen + slight denoise + normalize
      transformer = transformer
        .sharpen(1, 1, 0.7)
        .median(1)
        .normalise ? transformer.normalise() : transformer;

      await transformer.png({ compressionLevel: 6 }).toFile(outputPath);

      const producedMeta = await sharp(outputPath).metadata();

      return {
        outputPath,
        fileName: outputFileName,
        originalSize: { width: origW, height: origH },
        newSize: { width: producedMeta.width, height: producedMeta.height },
        fileSize: statFileSize(outputPath),
      };
    } catch (error) {
      throw new ApiError(`Enhancement failed: ${error.message}`, 500);
    }
  }
}

export default new EnhancementService();