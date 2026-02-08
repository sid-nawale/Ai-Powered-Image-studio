// frontend/src/app/(dashboard)/background-removal/page.jsx
'use client';

import { useState } from 'react';
import { Eraser, Download, Info } from 'lucide-react';
import api from '@/lib/api';
import { getImageUrl } from '@/lib/utils';
import ImageUploader from '@/components/ImageUploader';
import LoadingSpinner from '@/components/LoadingSpinner';

const styles = {
  card: 'bg-white rounded-xl border border-gray-200 shadow-sm',
  btnPrimary:
    'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed bg-indigo-600 text-white hover:bg-indigo-700 focus:ring-indigo-500 shadow-sm hover:shadow-md',
  badgeSuccess:
    'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700',
};

export default function BackgroundRemovalPage() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleProcess = async () => {
    if (!file) return;

    setLoading(true);
    setResult(null);

    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await api.post('/images/remove-background', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setResult(res.data.data);
    } catch (error) {
      alert(error.response?.data?.message || 'Processing failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl">
          <Eraser className="h-6 w-6 text-purple-600" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Remove Background</h1>
          <p className="text-gray-600">Instantly remove backgrounds from any image</p>
        </div>
      </div>

      {/* Upload Section */}
      <div className={`${styles.card} p-6 space-y-4`}>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">Upload Image</label>
          <ImageUploader onFileSelect={setFile} />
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
              Removing Background...
            </>
          ) : (
            <>
              <Eraser className="h-5 w-5" />
              Remove Background
            </>
          )}
        </button>
      </div>

      {/* Result Section */}
      {result && (
        <div className={`${styles.card} p-6 space-y-6 animate-slide-up`}>
          <h3 className="text-lg font-semibold text-gray-900">Result</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Original */}
            <div className="space-y-3">
              <span className="text-sm font-medium text-gray-700">Original</span>
              <div className="relative rounded-xl overflow-hidden border-2 border-gray-200">
                <img src={getImageUrl(result.original)} alt="Original" className="w-full h-auto" />
              </div>
            </div>

            {/* Processed */}
            <div className="space-y-3">
              <span className="text-sm font-medium text-gray-700 flex items-center gap-2">
                Background Removed
                <span className={styles.badgeSuccess}>Transparent</span>
              </span>
              <div
                className="relative rounded-xl overflow-hidden border-2 border-purple-500"
                style={{
                  backgroundImage: 'repeating-conic-gradient(#f3f4f6 0% 25%, white 0% 50%)',
                  backgroundSize: '20px 20px',
                }}
              >
                <img src={getImageUrl(result.processed)} alt="Processed" className="w-full h-auto" />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-200">
            <a href={getImageUrl(result.processed)} download className={styles.btnPrimary}>
              <Download className="h-4 w-4" />
              Download Result
            </a>
          </div>
        </div>
      )}

      {/* Info Box */}
      {!result && !loading && (
        <div className={`${styles.card} p-6 bg-gradient-to-br from-purple-50 to-pink-50 border-purple-100`}>
          <div className="flex gap-3">
            <div className="flex-shrink-0">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Info className="h-5 w-5 text-purple-600" />
              </div>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-gray-900 mb-2">Tips for best results:</h4>
              <ul className="text-sm text-gray-700 space-y-1">
                <li>• Works best with clear subject separation</li>
                <li>• High contrast images produce better results</li>
                <li>• Output is PNG with transparent background</li>
                <li>• Perfect for product photos and portraits</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
