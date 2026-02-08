'use client';

import { useState, useEffect } from 'react';
import { Maximize, Download, Info, Lock, Unlock } from 'lucide-react';
import api from '@/lib/api';
import { getImageUrl } from '@/lib/utils';
import ImageUploader from '@/components/ImageUploader';
import LoadingSpinner from '@/components/LoadingSpinner';

const PRESET_SIZES = [
  { label: '256px', value: 256 },
  { label: '512px', value: 512 },
  { label: '1024px', value: 1024 },
  { label: '2048px', value: 2048 },
];

const PRESET_PERCENTAGES = [
  { label: '25%', value: 0.25 },
  { label: '50%', value: 0.5 },
  { label: '75%', value: 0.75 },
  { label: '100%', value: 1.0 },
  { label: '150%', value: 1.5 },
  { label: '200%', value: 2.0 },
];

export default function ResizePage() {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [originalDimensions, setOriginalDimensions] = useState(null);
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const [lockAspect, setLockAspect] = useState(true);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      setOriginalDimensions(null);
      setWidth('');
      setHeight('');
      return;
    }
    const obj = URL.createObjectURL(file);
    setPreviewUrl(obj);

    // Load image to get natural dimensions
    const img = new Image();
    img.onload = () => {
      const dims = { width: img.naturalWidth, height: img.naturalHeight };
      setOriginalDimensions(dims);
      setWidth(dims.width.toString());
      setHeight(dims.height.toString());
    };
    img.src = obj;

    return () => URL.revokeObjectURL(obj);
  }, [file]);

  const handleWidthChange = (newWidth) => {
    setWidth(newWidth);
    if (lockAspect && originalDimensions && newWidth) {
      const w = parseInt(newWidth);
      if (!isNaN(w) && w > 0) {
        const aspectRatio = originalDimensions.width / originalDimensions.height;
        const calculatedHeight = Math.round(w / aspectRatio);
        setHeight(calculatedHeight.toString());
      }
    }
  };

  const handleHeightChange = (newHeight) => {
    setHeight(newHeight);
    if (lockAspect && originalDimensions && newHeight) {
      const h = parseInt(newHeight);
      if (!isNaN(h) && h > 0) {
        const aspectRatio = originalDimensions.width / originalDimensions.height;
        const calculatedWidth = Math.round(h * aspectRatio);
        setWidth(calculatedWidth.toString());
      }
    }
  };

  const applyPresetSize = (size) => {
    if (!originalDimensions) return;
    const aspectRatio = originalDimensions.width / originalDimensions.height;
    
    if (aspectRatio >= 1) {
      // Landscape or square - set width
      setWidth(size.toString());
      setHeight(Math.round(size / aspectRatio).toString());
    } else {
      // Portrait - set height
      setHeight(size.toString());
      setWidth(Math.round(size * aspectRatio).toString());
    }
  };

  const applyPercentage = (percent) => {
    if (!originalDimensions) return;
    setWidth(Math.round(originalDimensions.width * percent).toString());
    setHeight(Math.round(originalDimensions.height * percent).toString());
  };

  const handleProcess = async () => {
    if (!file) {
      alert('Please upload an image first.');
      return;
    }

    const w = width ? parseInt(width) : null;
    const h = height ? parseInt(height) : null;

    if (!w && !h) {
      alert('Please provide at least one dimension.');
      return;
    }

    if ((w && w <= 0) || (h && h <= 0)) {
      alert('Dimensions must be positive numbers.');
      return;
    }

    setLoading(true);
    setResult(null);

    const formData = new FormData();
    formData.append('image', file);
    if (w) formData.append('width', w.toString());
    if (h) formData.append('height', h.toString());

    try {
      const res = await api.post('/images/resize', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setResult(res.data.data);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Resize failed');
    } finally {
      setLoading(false);
    }
  };

  const disabled = !file || (!width && !height) || loading;

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-3 bg-gradient-to-r from-orange-50 to-red-50 rounded-xl">
          <Maximize className="h-6 w-6 text-orange-600" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Resize Image</h1>
          <p className="text-gray-600">Change image dimensions with aspect ratio control</p>
        </div>
      </div>

      {/* Upload Section */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">Upload Image</label>
          <ImageUploader onFileSelect={setFile} />
        </div>

        {previewUrl && (
          <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
            <div className="flex items-start gap-4">
              <img
                src={previewUrl}
                alt="Preview"
                className="rounded-lg h-32 w-auto object-contain border border-gray-200"
              />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900 mb-1">Original Image</p>
                {originalDimensions && (
                  <p className="text-sm text-gray-600">
                    Size: {originalDimensions.width} × {originalDimensions.height} px
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Resize Controls */}
      {originalDimensions && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-6">
          <h3 className="text-lg font-semibold text-gray-900">Resize Settings</h3>

          {/* Dimension Inputs */}
          <div className="space-y-4">
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-medium text-gray-700">Dimensions</label>
              <button
                type="button"
                onClick={() => setLockAspect(!lockAspect)}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  lockAspect
                    ? 'bg-orange-50 text-orange-700 border border-orange-200'
                    : 'bg-gray-50 text-gray-600 border border-gray-200'
                }`}
              >
                {lockAspect ? (
                  <>
                    <Lock className="h-4 w-4" />
                    Locked
                  </>
                ) : (
                  <>
                    <Unlock className="h-4 w-4" />
                    Unlocked
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-700 mb-2">Width (px)</label>
                <input
                  type="number"
                  value={width}
                  onChange={(e) => handleWidthChange(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200"
                  placeholder="Width"
                  min="1"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-700 mb-2">Height (px)</label>
                <input
                  type="number"
                  value={height}
                  onChange={(e) => handleHeightChange(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200"
                  placeholder="Height"
                  min="1"
                />
              </div>
            </div>

            <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
              <p className="text-xs text-blue-800">
                {lockAspect
                  ? '🔒 Aspect ratio locked - changing one dimension updates the other automatically'
                  : '🔓 Aspect ratio unlocked - dimensions can be set independently'}
              </p>
            </div>
          </div>

          {/* Preset Sizes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Quick Presets</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {PRESET_SIZES.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => applyPresetSize(preset.value)}
                  className="px-4 py-2 rounded-lg border border-gray-200 bg-white text-gray-700 hover:border-orange-300 hover:bg-orange-50 transition-all font-medium text-sm"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Percentage Presets */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Scale by Percentage</label>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {PRESET_PERCENTAGES.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => applyPercentage(preset.value)}
                  className="px-3 py-2 rounded-lg border border-gray-200 bg-white text-gray-700 hover:border-orange-300 hover:bg-orange-50 transition-all font-medium text-sm"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Action Button */}
          <button
            onClick={handleProcess}
            disabled={disabled}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 bg-gradient-to-r from-orange-500 to-red-500 text-white hover:shadow-lg focus:ring-orange-500 disabled:opacity-50 disabled:cursor-not-allowed w-full sm:w-auto"
            type="button"
          >
            {loading ? (
              <>
                <LoadingSpinner size="sm" />
                Resizing...
              </>
            ) : (
              <>
                <Maximize className="h-5 w-5" />
                Resize Image
              </>
            )}
          </button>
        </div>
      )}

      {/* Result Section */}
      {result && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-4 animate-slide-up">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Resized Image</h3>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
              Complete
            </span>
          </div>

          <div className="relative rounded-xl overflow-hidden bg-gray-100 border border-gray-200">
            <img src={getImageUrl(result.processed)} alt="Resized" className="w-full h-auto" />
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href={getImageUrl(result.processed)}
              download
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all bg-gradient-to-r from-orange-500 to-red-500 text-white hover:shadow-lg"
            >
              <Download className="h-4 w-4" />
              Download Resized Image
            </a>
          </div>
        </div>
      )}

      {/* Info Box */}
      {!result && !loading && (
        <div className="bg-white rounded-xl border border-orange-100 shadow-sm p-6 bg-gradient-to-br from-orange-50 to-red-50">
          <div className="flex gap-3">
            <div className="flex-shrink-0">
              <div className="p-2 bg-orange-100 rounded-lg">
                <Info className="h-5 w-5 text-orange-600" />
              </div>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-gray-900 mb-2">Resize Tips:</h4>
              <ul className="text-sm text-gray-700 space-y-1">
                <li>• Lock aspect ratio to maintain proportions</li>
                <li>• Use quick presets for common sizes</li>
                <li>• Scale by percentage for proportional resizing</li>
                <li>• Leave one dimension empty for automatic calculation</li>
                <li>• Perfect for optimizing images for web or social media</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}