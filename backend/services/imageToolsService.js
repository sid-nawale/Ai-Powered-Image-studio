import fs from 'fs';
import sharp from 'sharp';
import path from 'path';
import ApiError from '../utils/ApiError.js';

const UPLOAD_PATH = process.env.UPLOAD_PATH || './uploads';

function ensureUploadPath() {
  if (!fs.existsSync(UPLOAD_PATH)) {
    fs.mkdirSync(UPLOAD_PATH, { recursive: true });
  }
}

class ImageToolsService {
  /**
   * Resize image with width and/or height
   */
  async resizeImage(inputPath, width, height) {
    ensureUploadPath();
    try {
      const outputFileName = `resized-${Date.now()}.png`;
      const outputPath = path.join(UPLOAD_PATH, outputFileName);

      const w = width || null;
      const h = height || null;

      const transformer = sharp(inputPath)
        .withMetadata()
        .resize(w, h, {
          fit: 'inside',
          kernel: sharp.kernel.lanczos3,
          withoutEnlargement: false,
        });

      await transformer.png({ compressionLevel: 6 }).toFile(outputPath);
      
      return { outputPath, fileName: outputFileName };
    } catch (error) {
      throw new ApiError(`Resize failed: ${error.message}`, 500);
    }
  }

  /**
   * Crop image with bounds validation
   */
  async cropImage(inputPath, left, top, width, height) {
    ensureUploadPath();
    
    try {
      // Get image metadata for validation
      const metadata = await sharp(inputPath).metadata();
      
      // Validate crop area is within bounds
      if (left < 0 || top < 0) {
        throw new Error('Crop position cannot be negative');
      }
      
      if (width <= 0 || height <= 0) {
        throw new Error('Crop dimensions must be positive');
      }
      
      if (left + width > metadata.width || top + height > metadata.height) {
        throw new Error(
          `Crop area (${left + width}×${top + height}) exceeds image bounds (${metadata.width}×${metadata.height})`
        );
      }

      const outputFileName = `cropped-${Date.now()}.png`;
      const outputPath = path.join(UPLOAD_PATH, outputFileName);

      await sharp(inputPath)
        .withMetadata()
        .extract({ left, top, width, height })
        .png({ compressionLevel: 6 })
        .toFile(outputPath);

      return { outputPath, fileName: outputFileName };
    } catch (error) {
      throw new ApiError(`Crop failed: ${error.message}`, 500);
    }
  }

  /**
   * Convert image format with extended format support and quality control
   */
  async convertFormat(inputPath, format, quality = 92) {
    ensureUploadPath();
    
    try {
      const ext = format.toLowerCase();
      const supportedFormats = ['png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp', 'tiff', 'avif', 'heif'];
      
      if (!supportedFormats.includes(ext)) {
        throw new Error(`Unsupported format: ${ext}. Supported formats: ${supportedFormats.join(', ')}`);
      }

      // Normalize quality (1-100)
      const normalizedQuality = Math.max(1, Math.min(100, parseInt(quality) || 92));

      // Determine output extension
      let outputExt = ext;
      if (ext === 'jpeg') outputExt = 'jpg';
      
      const outputFileName = `converted-${Date.now()}.${outputExt}`;
      const outputPath = path.join(UPLOAD_PATH, outputFileName);

      const instance = sharp(inputPath).withMetadata();

      // Apply format-specific settings
      switch (ext) {
        case 'png':
          await instance.png({ 
            compressionLevel: 6,
            quality: normalizedQuality 
          }).toFile(outputPath);
          break;

        case 'jpg':
        case 'jpeg':
          await instance.jpeg({ 
            quality: normalizedQuality,
            mozjpeg: true 
          }).toFile(outputPath);
          break;

        case 'webp':
          await instance.webp({ 
            quality: normalizedQuality,
            effort: 4 
          }).toFile(outputPath);
          break;

        case 'avif':
          await instance.avif({ 
            quality: normalizedQuality,
            effort: 4 
          }).toFile(outputPath);
          break;

        case 'heif':
          await instance.heif({ 
            quality: normalizedQuality 
          }).toFile(outputPath);
          break;

        case 'gif':
          // Sharp doesn't directly support GIF output, convert via PNG first
          await instance.png({ compressionLevel: 6 }).toFile(outputPath);
          break;

        case 'bmp':
          // Convert to uncompressed format
          await instance.raw().toFile(outputPath.replace('.bmp', '.raw'));
          // Note: BMP support may require additional processing
          // For now, using PNG as fallback
          await instance.png({ compressionLevel: 0 }).toFile(outputPath);
          break;

        case 'tiff':
          await instance.tiff({ 
            quality: normalizedQuality,
            compression: 'lzw' 
          }).toFile(outputPath);
          break;

        default:
          throw new Error(`Format conversion not implemented for: ${ext}`);
      }

      return { outputPath, fileName: outputFileName };
    } catch (error) {
      throw new ApiError(`Format conversion failed: ${error.message}`, 500);
    }
  }

  /**
   * Get image metadata
   */
  async getImageMetadata(inputPath) {
    try {
      const metadata = await sharp(inputPath).metadata();
      return {
        width: metadata.width,
        height: metadata.height,
        format: metadata.format,
        size: metadata.size,
        space: metadata.space,
        channels: metadata.channels,
        depth: metadata.depth,
        hasAlpha: metadata.hasAlpha,
      };
    } catch (error) {
      throw new ApiError(`Failed to read image metadata: ${error.message}`, 500);
    }
  }
}

export default new ImageToolsService();