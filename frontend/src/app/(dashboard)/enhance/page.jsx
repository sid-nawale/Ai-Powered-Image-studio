// frontend/src/app/(dashboard)/enhance/page.jsx
'use client';

import { useState, useEffect } from 'react';
import { Sparkles, Download, ExternalLink, Copy, Info } from 'lucide-react';
import api from '@/lib/api';
import { getImageUrl } from '@/lib/utils';
import ImageUploader from '@/components/ImageUploader';
import LoadingSpinner from '@/components/LoadingSpinner';

const styles = {
  card: 'bg-white rounded-xl border border-gray-200 shadow-sm',
  btnPrimary:
    'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed bg-indigo-600 text-white hover:bg-indigo-700 focus:ring-indigo-500 shadow-sm hover:shadow-md',
  btnSecondary:
    'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 focus:ring-gray-400',
  btnGhost:
    'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed bg-transparent text-gray-600 hover:bg-gray-100 hover:text-gray-900',
  badgeSuccess:
    'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700',
};

export default function EnhancePage() {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [scale, setScale] = useState(2);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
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
    formData.append('scale', scale);

    try {
      const res = await api.post('/images/enhance', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          if (!progressEvent.total) return;
          const pct = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setProgress(pct);
        },
      });

      setResult(res.data.data);
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || 'Enhancement failed');
    } finally {
      setLoading(false);
      setProgress(0);
    }
  };

  const openInNewTab = (url) => {
    window.open(getImageUrl(url), '_blank', 'noopener,noreferrer');
  };

  const copyLink = async (url) => {
    try {
      await navigator.clipboard.writeText(getImageUrl(url));
      alert('Link copied to clipboard');
    } catch {
      alert('Could not copy link');
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl">
          <Sparkles className="h-6 w-6 text-green-600" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Enhance Image</h1>
          <p className="text-gray-600">Upscale and improve image quality with AI</p>
        </div>
      </div>

      {/* Upload Section */}
      <div className={`${styles.card} p-6 space-y-4`}>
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
                <p className="text-xs text-gray-500">Ready to enhance</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Settings Section */}
      <div className={`${styles.card} p-6 space-y-4`}>
        <div>
          <label htmlFor="scale" className="block text-sm font-medium text-gray-700 mb-3">
            Enhancement Scale
          </label>
          <div className="grid grid-cols-3 gap-3">
            {[2, 3, 4].map((scaleOption) => (
              <button
                key={scaleOption}
                type="button"
                onClick={() => setScale(scaleOption)}
                className={`
                  p-4 rounded-xl border-2 transition-all text-left
                  ${scale === scaleOption ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-gray-300 bg-white'}
                `}
              >
                <div className="font-semibold text-gray-900 mb-1">{scaleOption}x Scale</div>
                <div className="text-xs text-gray-600">
                  {scaleOption === 2 && 'Double size'}
                  {scaleOption === 3 && 'Triple size'}
                  {scaleOption === 4 && 'Quadruple size'}
                </div>
              </button>
            ))}
          </div>
          <div className="mt-3 flex items-start gap-2 p-3 bg-blue-50 rounded-lg border border-blue-100">
            <Info className="h-4 w-4 text-blue-600 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-blue-800">
              Higher scales produce larger, more detailed images but may take longer to process.
            </p>
          </div>
        </div>

        <button
          onClick={handleProcess}
          disabled={!file || loading}
          className={`${styles.btnPrimary} w-full sm:w-auto px-6 py-3 text-base rounded-xl`}
          type="button"
        >
          {loading ? (
            <>
              <LoadingSpinner size="sm" />
              {progress > 0 ? `Uploading ${progress}%` : 'Processing...'}
            </>
          ) : (
            <>
              <Sparkles className="h-5 w-5" />
              Enhance Image
            </>
          )}
        </button>
      </div>

      {/* Result Section */}
      {result && (
        <div className={`${styles.card} p-6 space-y-6 animate-slide-up`}>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Enhanced Result</h3>
            {result.fileSize && (
              <span className="text-sm text-gray-500">{Math.round(result.fileSize / 1024)} KB</span>
            )}
          </div>

          {/* Before/After Comparison */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Original */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Original</span>
                <span className="text-xs text-gray-500">
                  {result.originalSize?.width || '—'} × {result.originalSize?.height || '—'}
                </span>
              </div>
              <div className="relative rounded-xl overflow-hidden bg-gray-100 border-2 border-gray-200">
                <img src={getImageUrl(result.original)} alt="Original" className="w-full h-auto" />
              </div>
            </div>

            {/* Enhanced */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  Enhanced
                  <span className={styles.badgeSuccess}>+{scale}x</span>
                </span>
                <span className="text-xs text-gray-500">
                  {result.newSize?.width || '—'} × {result.newSize?.height || '—'}
                </span>
              </div>
              <div className="relative rounded-xl overflow-hidden bg-gray-100 border-2 border-green-500">
                <img src={getImageUrl(result.enhanced)} alt="Enhanced" className="w-full h-auto" />
                <div className="absolute top-3 right-3">
                  <div className={styles.badgeSuccess}>Enhanced</div>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-200">
            <a href={getImageUrl(result.enhanced)} download className={styles.btnPrimary}>
              <Download className="h-4 w-4" />
              Download Enhanced
            </a>

            <button onClick={() => openInNewTab(result.enhanced)} className={styles.btnSecondary} type="button">
              <ExternalLink className="h-4 w-4" />
              Open in New Tab
            </button>

            <button onClick={() => copyLink(result.enhanced)} className={styles.btnGhost} type="button">
              <Copy className="h-4 w-4" />
              Copy Link
            </button>
          </div>
        </div>
      )}

      {/* Info Box */}
      {!result && !loading && (
        <div className={`${styles.card} p-6 bg-gradient-to-br from-green-50 to-emerald-50 border-green-100`}>
          <div className="flex gap-3">
            <div className="flex-shrink-0">
              <div className="p-2 bg-green-100 rounded-lg">
                <Sparkles className="h-5 w-5 text-green-600" />
              </div>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-gray-900 mb-2">About Image Enhancement</h4>
              <ul className="text-sm text-gray-700 space-y-1">
                <li>• Upscale images up to 4x their original size</li>
                <li>• AI preserves and enhances fine details</li>
                <li>• Best for photos, artwork, and graphics</li>
                <li>• Outputs high-quality results suitable for printing</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
