// models/ImageHistory.js
import mongoose from 'mongoose';

const imageHistorySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  operationType: {
    type: String,
    enum: ['text-to-image', 'background-removal', 'enhancement', 'resize', 'crop', 'convert'],
    required: true
  },
  originalImage: { type: String },
  processedImage: { type: String, required: true },
  prompt: { type: String },
  settings: { type: mongoose.Schema.Types.Mixed }
}, { timestamps: true });

imageHistorySchema.index({ user: 1, createdAt: -1 });

const ImageHistory = mongoose.models.ImageHistory || mongoose.model('ImageHistory', imageHistorySchema);
export default ImageHistory;
