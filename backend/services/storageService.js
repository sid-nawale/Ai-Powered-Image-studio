// /services/storageService.js
import fs from 'fs';
import path from 'path';
import { promisify } from 'util';
import ApiError from '../utils/ApiError.js';
import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';
dotenv.config();

const unlinkAsync = promisify(fs.unlink);

const USE_CLOUD = (process.env.USE_CLOUD_STORAGE || 'false').toLowerCase() === 'true';
const UPLOAD_PATH = process.env.UPLOAD_PATH || './uploads';
const UPLOADS_ABSOLUTE = path.resolve(process.cwd(), UPLOAD_PATH);
const SERVER_ORIGIN = process.env.SERVER_ORIGIN || ''; // optional; e.g. http://localhost:5000

// configure cloudinary only if actual creds present
if (USE_CLOUD) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true
  });
}

/**
 * Upload a local file. If USE_CLOUD_STORAGE=false, returns a web-accessible local URL.
 * Returns { url, providerResponse }
 */
export async function uploadFile(localPath, options = {}) {
  if (!fs.existsSync(localPath)) throw new ApiError('File not found', 404);

  // If cloud storage disabled, return a path clients can fetch from server's /uploads static route
  if (!USE_CLOUD) {
    const filename = path.basename(localPath);
    const webPath = `/uploads/${filename}`;

    // If SERVER_ORIGIN provided, return absolute URL to ease frontend usage
    const absoluteUrl = SERVER_ORIGIN ? `${SERVER_ORIGIN.replace(/\/$/, '')}${webPath}` : webPath;

    return { url: absoluteUrl, providerResponse: null };
  }

  try {
    const folder = options.folder || 'ai-image-studio';
    const res = await cloudinary.uploader.upload(localPath, {
      resource_type: 'image',
      folder,
      use_filename: false,
      unique_filename: true,
      overwrite: false
    });

    return { url: res.secure_url, providerResponse: res };
  } catch (err) {
    throw new ApiError(`Cloudinary upload failed: ${err.message}`, 500);
  }
}

/**
 * Delete a local file if exists. Non-fatal (logs on failure).
 */
export async function deleteLocalFile(localPath) {
  try {
    if (fs.existsSync(localPath)) {
      await unlinkAsync(localPath);
    }
  } catch (err) {
    console.warn('Failed to delete local file:', localPath, err.message);
  }
}
