'use client';

import { useState, useEffect, useCallback } from 'react';
import { Crop as CropIcon, Download, Info, RotateCw, ZoomIn } from 'lucide-react';
import Cropper from 'react-easy-crop';
import api from '@/lib/api';
import { getImageUrl } from '@/lib/utils';
import ImageUploader from '@/components/ImageUploader';
import LoadingSpinner from '@/components/LoadingSpinner';

const ASPECT_RATIOS = [
  { label: 'Free', value: null },
  { label: '1:1', value: 1 / 1 },
  { label: '4:3', value: 4 / 3 },
  { label: '16:9', value: 16 / 9 },
  { label: '3:4', value: 3 / 4 },
  { label: '9:16', value: 9 / 16 },
];

export default function CropPage() {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [aspect, setAspect] = useState(null);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [imageDimensions, setImageDimensions] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      setImageDimensions(null);
      return;
    }
    const obj = URL.createObjectURL(file);
    setPreviewUrl(obj);

    // Load image to get natural dimensions
    const img = new Image();
    img.onload = () => {
      setImageDimensions({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.src = obj;

    return () => URL.revokeObjectURL(obj);
  }, [file]);

  const onCropComplete = useCallback((croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleProcess = async () => {
    if (!file || !croppedAreaPixels) {
      alert('Please upload an image and adjust the crop area.');
      return;
    }

    const { x, y, width, height } = croppedAreaPixels;

    // Validate bounds
    if (!imageDimensions) {
      alert('Image dimensions not loaded yet');
      return;
    }

    if (
      x < 0 ||
      y < 0 ||
      width <= 0 ||
      height <= 0 ||
      x + width > imageDimensions.width ||
      y + height > imageDimensions.height
    ) {
      alert('Crop area is out of bounds. Please adjust.');
      return;
    }

    setLoading(true);
    setResult(null);

    const formData = new FormData();
    formData.append('image', file);
    formData.append('left', Math.round(x));
    formData.append('top', Math.round(y));
    formData.append('width', Math.round(width));
    formData.append('height', Math.round(height));

    try {
      const res = await api.post('/images/crop', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setResult(res.data.data);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Crop failed');
    } finally {
      setLoading(false);
    }
  };

  const resetCrop = () => {
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setRotation(0);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-3 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl">
          <CropIcon className="h-6 w-6 text-yellow-600" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Crop Image</h1>
          <p className="text-gray-600">Interactive cropping with aspect ratio control</p>
        </div>
      </div>

      {/* Upload Section */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">Upload Image</label>
          <ImageUploader onFileSelect={setFile} />
        </div>

        {imageDimensions && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Info className="h-4 w-4" />
            <span>
              Original size: {imageDimensions.width} × {imageDimensions.height} px
            </span>
          </div>
        )}
      </div>

      {/* Crop Editor */}
      {previewUrl && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-6">
          <h3 className="text-lg font-semibold text-gray-900">Adjust Crop Area</h3>

          {/* Cropper */}
          <div className="relative w-full h-96 bg-gray-900 rounded-lg overflow-hidden">
            <Cropper
              image={previewUrl}
              crop={crop}
              zoom={zoom}
              rotation={rotation}
              aspect={aspect}
              onCropChange={setCrop}
              onCropComplete={onCropComplete}
              onZoomChange={setZoom}
              onRotationChange={setRotation}
            />
          </div>

          {/* Controls */}
          <div className="space-y-6">
            {/* Aspect Ratio */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Aspect Ratio</label>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {ASPECT_RATIOS.map((ratio) => (
                  <button
                    key={ratio.label}
                    type="button"
                    onClick={() => setAspect(ratio.value)}
                    className={`px-4 py-2 rounded-lg border-2 font-medium transition-all ${
                      aspect === ratio.value
                        ? 'border-yellow-500 bg-yellow-50 text-yellow-700'
                        : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    {ratio.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Zoom */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <ZoomIn className="h-4 w-4" />
                  Zoom
                </label>
                <span className="text-sm text-gray-600">{Math.round(zoom * 100)}%</span>
              </div>
              <input
                type="range"
                min={1}
                max={3}
                step={0.1}
                value={zoom}
                onChange={(e) => setZoom(parseFloat(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-yellow-600"
              />
            </div>

            {/* Rotation */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <RotateCw className="h-4 w-4" />
                  Rotation
                </label>
                <span className="text-sm text-gray-600">{rotation}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={360}
                step={1}
                value={rotation}
                onChange={(e) => setRotation(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-yellow-600"
              />
            </div>

            {/* Crop Info */}
            {croppedAreaPixels && (
              <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
                <p className="text-xs text-blue-800 font-medium mb-1">Crop Area (pixels):</p>
                <p className="text-xs text-blue-700">
                  Position: ({Math.round(croppedAreaPixels.x)}, {Math.round(croppedAreaPixels.y)}) • Size:{' '}
                  {Math.round(croppedAreaPixels.width)} × {Math.round(croppedAreaPixels.height)}
                </p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-3">
              <button
                onClick={handleProcess}
                disabled={!file || loading || !croppedAreaPixels}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed bg-gradient-to-r from-yellow-500 to-orange-500 text-white hover:shadow-lg focus:ring-yellow-500"
                type="button"
              >
                {loading ? (
                  <>
                    <LoadingSpinner size="sm" />
                    Cropping...
                  </>
                ) : (
                  <>
                    <CropIcon className="h-5 w-5" />
                    Crop Image
                  </>
                )}
              </button>

              <button
                onClick={resetCrop}
                type="button"
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-medium transition-all bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Result Section */}
      {result && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-4 animate-slide-up">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Cropped Image</h3>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
              Complete
            </span>
          </div>

          <div className="relative rounded-xl overflow-hidden bg-gray-100 border border-gray-200">
            <img src={getImageUrl(result.processed)} alt="Cropped" className="w-full h-auto" />
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href={getImageUrl(result.processed)}
              download
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all bg-gradient-to-r from-yellow-500 to-orange-500 text-white hover:shadow-lg"
            >
              <Download className="h-4 w-4" />
              Download Cropped Image
            </a>
          </div>
        </div>
      )}

      {/* Info Box */}
      {!result && !loading && (
        <div className="bg-white rounded-xl border border-yellow-100 shadow-sm p-6 bg-gradient-to-br from-yellow-50 to-orange-50">
          <div className="flex gap-3">
            <div className="flex-shrink-0">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Info className="h-5 w-5 text-yellow-600" />
              </div>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-gray-900 mb-2">Crop Tips:</h4>
              <ul className="text-sm text-gray-700 space-y-1">
                <li>• Drag the crop area to reposition</li>
                <li>• Use corners/edges to resize the crop area</li>
                <li>• Choose an aspect ratio for consistent dimensions</li>
                <li>• Zoom and rotate for precise adjustments</li>
                <li>• Perfect for profile pictures, thumbnails, and more</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}