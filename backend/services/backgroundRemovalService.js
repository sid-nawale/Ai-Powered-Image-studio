// services/backgroundRemovalService.js
import fs from 'fs';
import path from 'path';
import axios from 'axios';
import FormData from 'form-data';
import sharp from 'sharp';
import ApiError from '../utils/ApiError.js';

class BackgroundRemovalService {
  /**
   * Removes background from the input image file.
   * - Primary: use remove.bg API when REMOVE_BG_API_KEY is present
   * - Fallback: use sharp to output PNG with alpha (no real segmentation)
   * Returns: { outputPath, fileName }
   */
  async removeBackground(inputPath) {
    const uploadPath = process.env.UPLOAD_PATH || './uploads';

    // ensure uploads folder exists
    if (!fs.existsSync(uploadPath)) fs.mkdirSync(uploadPath, { recursive: true });

    const apiKey = process.env.REMOVE_BG_API_KEY;

    if (apiKey) {
      try {
        const form = new FormData();
        form.append('image_file', fs.createReadStream(inputPath));
        // size/options: 'auto' is fine; you can pass 'bg_color' or 'format' if required
        form.append('size', 'auto');

        const res = await axios.post('https://api.remove.bg/v1.0/removebg', form, {
          headers: {
            ...form.getHeaders(),
            'X-Api-Key': apiKey,
          },
          responseType: 'arraybuffer',
          maxContentLength: Infinity,
          maxBodyLength: Infinity,
        });

        if (res.status !== 200) {
          throw new ApiError(`remove.bg failed: ${res.status} ${res.statusText}`, 500);
        }

        const outputFileName = `no-bg-${Date.now()}.png`;
        const outputPath = path.join(uploadPath, outputFileName);

        fs.writeFileSync(outputPath, res.data);

        return { outputPath, fileName: outputFileName };
      } catch (err) {
        // surface friendly error
        const msg = err.response?.data?.errors?.[0]?.title || err.message || 'remove.bg request failed';
        throw new ApiError(`Background removal failed (remove.bg): ${msg}`, 500);
      }
    }

    // Fallback: minimal alpha PNG (does NOT remove background, only ensures PNG + alpha)
    try {
      const outputFileName = `no-bg-fallback-${Date.now()}.png`;
      const outputPath = path.join(uploadPath, outputFileName);

      await sharp(inputPath)
        .ensureAlpha()
        .png()
        .toFile(outputPath);

      return { outputPath, fileName: outputFileName };
    } catch (error) {
      throw new ApiError(`Background removal fallback failed: ${error.message}`, 500);
    }
  }
}

export default new BackgroundRemovalService();