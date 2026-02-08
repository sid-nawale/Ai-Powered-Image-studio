'use client';

import { useState, useEffect } from 'react';
import { RefreshCw, Download, ExternalLink, Copy, Info, FileImage } from 'lucide-react';
import api from '@/lib/api';
import { getImageUrl } from '@/lib/utils';
import ImageUploader from '@/components/ImageUploader';
import LoadingSpinner from '@/components/LoadingSpinner';

const formats = [
  { 
    value: 'png', 
    label: 'PNG', 
    description: 'Lossless, supports transparency',
    icon: '🖼️',
    category: 'common'
  },
  { 
    value: 'jpg', 
    label: 'JPG/JPEG', 
    description: 'Smaller file size, photos',
    icon: '📷',
    category: 'common'
  },
  { 
    value: 'webp', 
    label: 'WebP', 
    description: 'Modern, best compression',
    icon: '🌐',
    category: 'common'
  },
  { 
    value: 'gif', 
    label: 'GIF', 
    description: 'Animations, limited colors',
    icon: '🎬',
    category: 'common'
  },
  { 
    value: 'bmp', 
    label: 'BMP', 
    description: 'Uncompressed, large files',
    icon: '📋',
    category: 'advanced'
  },
  { 
    value: 'tiff', 
    label: 'TIFF', 
    description: 'Professional, high quality',
    icon: '🎨',
    category: 'advanced'
  },
  { 
    value: 'avif', 
    label: 'AVIF', 
    description: 'Next-gen, excellent compression',
    icon: '🚀',
    category: 'advanced'
  },
  { 
    value: 'heif', 
    label: 'HEIF', 
    description: 'Apple devices, efficient',
    icon: '🍎',
    category: 'advanced'
  },
];

export default function ConvertPage() {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [format, setFormat] = useState('png');
  const [quality, setQuality] = useState(92);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const obj = URL.createObjectURL(file);
    setPreviewUrl(obj);
    return () => URL.revokeObjectURL(obj);
  }, [file]);

  const handleProcess = async () => {
    if (!file) {
      alert('Please upload an image first.');
      return;
    }

    setLoading(true);
    setProgress(0);
    setResult(null);

    const formData = new FormData();
    formData.append('image', file);
    formData.append('format', format);
    
    // Only send quality for lossy formats
    if (['jpg', 'jpeg', 'webp', 'avif'].includes(format)) {
      formData.append('quality', quality);
    }

    try {
      const res = await api.post('/images/convert', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => {
          if (e.total) setProgress(Math.round((e.loaded * 100) / e.total));
        },
      });
      setResult(res.data.data);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Conversion failed');
    } finally {
      setLoading(false);
      setProgress(0);
    }
  };

  const open = (url) => window.open(getImageUrl(url), '_blank');
  
  const copy = async (url) => {
    try {
      await navigator.clipboard.writeText(getImageUrl(url));
      alert('Link copied to clipboard');
    } catch {
      alert('Copy failed');
    }
  };

  const commonFormats = formats.filter(f => f.category === 'common');
  const advancedFormats = formats.filter(f => f.category === 'advanced');
  const selectedFormat = formats.find(f => f.value === format);
  const supportsQuality = ['jpg', 'jpeg', 'webp', 'avif'].includes(format);

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-3 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl">
          <RefreshCw className="h-6 w-6 text-indigo-600" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Convert Format</h1>
          <p className="text-gray-600">Convert between multiple image formats with quality control</p>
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
                className="rounded-lg h-24 w-24 object-cover border border-gray-200"
              />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900 mb-1">Original Image</p>
                <p className="text-xs text-gray-500">
                  {file.type || 'Unknown format'} • {(file.size / 1024).toFixed(2)} KB
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Format Selection */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Convert To (Common Formats)
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {commonFormats.map((fmt) => (
              <button
                key={fmt.value}
                type="button"
                onClick={() => setFormat(fmt.value)}
                className={`p-4 rounded-xl border-2 transition-all text-left ${
                  format === fmt.value
                    ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-200'
                    : 'border-gray-200 hover:border-gray-300 bg-white'
                }`}
              >
                <div className="text-2xl mb-2">{fmt.icon}</div>
                <div className="font-semibold text-gray-900 mb-1">{fmt.label}</div>
                <div className="text-xs text-gray-600 leading-tight">{fmt.description}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Advanced Formats Toggle */}
        <div>
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 transition-all text-sm font-medium"
          >
            <FileImage className="h-4 w-4" />
            {showAdvanced ? 'Hide' : 'Show'} Advanced Formats
          </button>
        </div>

        {/* Advanced Formats */}
        {showAdvanced && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Advanced Formats
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {advancedFormats.map((fmt) => (
                <button
                  key={fmt.value}
                  type="button"
                  onClick={() => setFormat(fmt.value)}
                  className={`p-4 rounded-xl border-2 transition-all text-left ${
                    format === fmt.value
                      ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-200'
                      : 'border-gray-200 hover:border-gray-300 bg-white'
                  }`}
                >
                  <div className="text-2xl mb-2">{fmt.icon}</div>
                  <div className="font-semibold text-gray-900 mb-1">{fmt.label}</div>
                  <div className="text-xs text-gray-600 leading-tight">{fmt.description}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Quality Control */}
        {supportsQuality && (
          <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-medium text-gray-700">
                Quality Level
              </label>
              <span className="text-sm font-semibold text-indigo-600">{quality}%</span>
            </div>
            <input
              type="range"
              min={1}
              max={100}
              step={1}
              value={quality}
              onChange={(e) => setQuality(parseInt(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
            <div className="flex justify-between mt-2">
              <span className="text-xs text-gray-500">Lower size</span>
              <span className="text-xs text-gray-500">Higher quality</span>
            </div>
          </div>
        )}

        {/* Format Info */}
        {selectedFormat && (
          <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
            <div className="flex gap-3">
              <div className="text-2xl">{selectedFormat.icon}</div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-900 mb-1">
                  {selectedFormat.label} Format
                </p>
                <p className="text-xs text-gray-700">{selectedFormat.description}</p>
              </div>
            </div>
          </div>
        )}

        {/* Convert Button */}
        <button
          onClick={handleProcess}
          disabled={!file || loading}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:shadow-lg focus:ring-indigo-500 w-full sm:w-auto"
          type="button"
        >
          {loading ? (
            <>
              <LoadingSpinner size="sm" />
              {progress > 0 ? `Uploading ${progress}%` : 'Converting...'}
            </>
          ) : (
            <>
              <RefreshCw className="h-5 w-5" />
              Convert to {format.toUpperCase()}
            </>
          )}
        </button>
      </div>

      {/* Result Section */}
      {result && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-4 animate-slide-up">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Converted Image</h3>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-700">
              {format.toUpperCase()}
            </span>
          </div>

          <div className="relative rounded-xl overflow-hidden bg-gray-100 border border-gray-200">
            <img src={getImageUrl(result.processed)} alt="Converted" className="w-full h-auto" />
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href={getImageUrl(result.processed)}
              download
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:shadow-lg"
            >
              <Download className="h-4 w-4" />
              Download {format.toUpperCase()}
            </a>

            <button
              onClick={() => open(result.processed)}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-medium transition-all bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
              type="button"
            >
              <ExternalLink className="h-4 w-4" />
              Open in New Tab
            </button>

            <button
              onClick={() => copy(result.processed)}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-medium transition-all bg-transparent text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              type="button"
            >
              <Copy className="h-4 w-4" />
              Copy Link
            </button>
          </div>
        </div>
      )}

      {/* Info Box */}
      {!result && !loading && (
        <div className="bg-white rounded-xl border border-indigo-100 shadow-sm p-6 bg-gradient-to-br from-indigo-50 to-purple-50">
          <div className="flex gap-3">
            <div className="flex-shrink-0">
              <div className="p-2 bg-indigo-100 rounded-lg">
                <Info className="h-5 w-5 text-indigo-600" />
              </div>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-gray-900 mb-2">Format Guide:</h4>
              <ul className="text-sm text-gray-700 space-y-1.5">
                <li>• <strong>PNG:</strong> Lossless quality, perfect for graphics & logos (supports transparency)</li>
                <li>• <strong>JPG:</strong> Best for photographs, smaller file sizes (no transparency)</li>
                <li>• <strong>WebP:</strong> Modern format with excellent compression for web</li>
                <li>• <strong>GIF:</strong> For simple animations and graphics with limited colors</li>
                <li>• <strong>AVIF:</strong> Next-generation format with superior compression</li>
                <li>• <strong>TIFF:</strong> Professional use, preserves maximum quality</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}