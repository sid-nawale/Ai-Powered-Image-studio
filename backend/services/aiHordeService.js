import axios from 'axios';
import fs from 'fs';
import path from 'path';
import ApiError from '../utils/ApiError.js';

class AIHordeService {
  constructor() {
    this.baseURL = process.env.AI_HORDE_BASE_URL || 'https://aihorde.net/api/v2';
    this.apiKey = process.env.AI_HORDE_API_KEY || null;
  }

  async generateImage(prompt, settings = {}) {
    if (!prompt) throw new ApiError('Prompt required', 400);

    const payload = {
      prompt,
      models: ['stable_diffusion'],
      params: {
        sampler: settings.sampler || 'k_euler_a',
        cfg_scale: settings.cfg_scale ?? 7,
        steps: Math.min(settings.steps ?? 20, 25),
        width: settings.width ?? 512,
        height: settings.height ?? 512,
        seed: String(settings.seed ?? Math.floor(Math.random() * 1e9)),
        negative_prompt: settings.negative_prompt || ''
      },
      trusted_workers: true,
      nsfw: false
    };

    try {
      const submitRes = await axios.post(
        `${this.baseURL}/generate/async`,
        payload,
        {
          headers: {
            'Content-Type': 'application/json',
            ...(this.apiKey ? { apikey: this.apiKey } : {})
          }
        }
      );

      const generationId = submitRes.data?.id;
      if (!generationId) throw new ApiError('Failed to start generation', 500);

      let attempts = 0;
      let delay = 2000;
      const maxAttempts = 40;

      while (attempts < maxAttempts) {
        attempts++;
        await this.sleep(delay);
        delay = Math.min(delay + 1000, 8000);

        const check = await axios.get(
          `${this.baseURL}/generate/check/${generationId}`,
          { headers: this.apiKey ? { apikey: this.apiKey } : {} }
        );

        if (check.data?.done) {
          const status = await axios.get(
            `${this.baseURL}/generate/status/${generationId}`,
            { headers: this.apiKey ? { apikey: this.apiKey } : {} }
          );

          const img = status.data?.generations?.[0];
          if (!img?.img) break;

          const dir = process.env.UPLOAD_PATH || './uploads';
          fs.mkdirSync(dir, { recursive: true });

          const imgRes = await axios.get(img.img, {
            responseType: 'arraybuffer'
          });

          const fileName = `generated-${Date.now()}.png`;
          const filePath = path.join(dir, fileName);

          fs.writeFileSync(filePath, imgRes.data);

          return {
            imagePath: filePath,
            fileName,
            seed: img.seed
          };
        }
      }

      throw new ApiError('Image generation timed out', 504);
    } catch (err) {
      throw new ApiError(
        `AI Horde generation failed: ${JSON.stringify(err.response?.data || err.message)}`,
        err.response?.status || 500
      );
    }
  }

  sleep(ms) {
    return new Promise(r => setTimeout(r, ms));
  }
}

export default new AIHordeService();
