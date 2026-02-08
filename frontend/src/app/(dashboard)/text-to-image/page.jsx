// frontend/src/app/(dashboard)/text-to-image/page.jsx
'use client';

import { useState } from 'react';
import { Wand2, Download, Settings, Sparkles } from 'lucide-react';
import api from '@/lib/api';
import { getImageUrl } from '@/lib/utils';
import LoadingSpinner from '@/components/LoadingSpinner';

const styles = {
  card: 'bg-white rounded-xl border border-gray-200 shadow-sm',
  input:
    'w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200',
  btnPrimary:
    'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed bg-indigo-600 text-white hover:bg-indigo-700 focus:ring-indigo-500 shadow-sm hover:shadow-md',
  btnSecondary:
    'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 focus:ring-gray-400',
  btnGhost:
    'inline-flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed bg-transparent text-gray-600 hover:bg-gray-100 hover:text-gray-900 text-sm',
};

export default function TextToImagePage() {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [settings, setSettings] = useState({
    width: 512,
    height: 512,
    steps: 30,
  });

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) {
      alert('Please enter a prompt.');
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const res = await api.post('/images/text-to-image', {
        prompt,
        settings,
      });

      setResult(res.data.data);
    } catch (error) {
      alert(error.response?.data?.message || 'Generation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-3 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl">
          <Wand2 className="h-6 w-6 text-blue-600" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Text to Image</h1>
          <p className="text-gray-600">Generate stunning images from your imagination</p>
        </div>
      </div>

      {/* Main Form */}
      <form onSubmit={handleGenerate} className="space-y-6">
        <div className={`${styles.card} p-6 space-y-4`}>
          <div>
            <label htmlFor="prompt" className="block text-sm font-medium text-gray-700 mb-2">
              Image Description
            </label>
            <textarea
              id="prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className={`${styles.input} min-h-[120px] resize-none`}
              placeholder="A beautiful sunset over snow-capped mountains, with vibrant orange and pink clouds, photorealistic..."
              required
            />
            <p className="mt-2 text-xs text-gray-500">
              Be specific and descriptive for best results. Include details about style, mood, colors, and composition.
            </p>
          </div>

          {/* Settings Toggle */}
          <div>
            <button type="button" onClick={() => setShowSettings(!showSettings)} className={styles.btnGhost}>
              <Settings className="h-4 w-4" />
              {showSettings ? 'Hide' : 'Show'} Advanced Settings
            </button>
          </div>

          {/* Advanced Settings */}
          {showSettings && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-gray-200 animate-slide-up">
              <div>
                <label htmlFor="width" className="block text-sm font-medium text-gray-700 mb-2">
                  Width (px)
                </label>
                <input
                  id="width"
                  type="number"
                  value={settings.width}
                  onChange={(e) => setSettings({ ...settings, width: parseInt(e.target.value) || 512 })}
                  className={styles.input}
                  min="256"
                  max="1024"
                  step="64"
                />
              </div>

              <div>
                <label htmlFor="height" className="block text-sm font-medium text-gray-700 mb-2">
                  Height (px)
                </label>
                <input
                  id="height"
                  type="number"
                  value={settings.height}
                  onChange={(e) => setSettings({ ...settings, height: parseInt(e.target.value) || 512 })}
                  className={styles.input}
                  min="256"
                  max="1024"
                  step="64"
                />
              </div>

              <div>
                <label htmlFor="steps" className="block text-sm font-medium text-gray-700 mb-2">
                  Steps (Quality)
                </label>
                <input
                  id="steps"
                  type="number"
                  value={settings.steps}
                  onChange={(e) => setSettings({ ...settings, steps: parseInt(e.target.value) || 30 })}
                  className={styles.input}
                  min="10"
                  max="50"
                />
              </div>
            </div>
          )}
        </div>

        {/* Generate Button */}
        <button
          type="submit"
          disabled={loading || !prompt.trim()}
          className={`${styles.btnPrimary} w-full sm:w-auto px-6 py-3 text-base rounded-xl group`}
        >
          {loading ? (
            <>
              <LoadingSpinner size="sm" />
              Generating...
            </>
          ) : (
            <>
              <Wand2 className="h-5 w-5" />
              Generate Image
              <Sparkles className="h-4 w-4 opacity-70" />
            </>
          )}
        </button>
      </form>

      {/* Loading State */}
      {loading && (
        <div className={`${styles.card} p-8 text-center animate-scale-in`}>
          <div className="flex flex-col items-center gap-4">
            <div className="p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-full">
              <Sparkles className="h-8 w-8 text-blue-600 animate-pulse" />
            </div>
            <div>
              <p className="text-lg font-semibold text-gray-900 mb-1">Creating your image...</p>
              <p className="text-sm text-gray-600">This may take up to a minute</p>
            </div>
          </div>
        </div>
      )}

      {/* Result */}
      {result && !loading && (
        <div className={`${styles.card} p-6 space-y-4 animate-slide-up`}>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Generated Image</h3>
            <span className="text-sm text-gray-500">
              {settings.width}×{settings.height}px
            </span>
          </div>

          <div className="relative rounded-xl overflow-hidden bg-gray-100 border border-gray-200">
            <img src={getImageUrl(result.image)} alt="Generated" className="w-full h-auto" />
          </div>

          <div className="flex flex-wrap gap-3">
            <a href={getImageUrl(result.image)} download className={styles.btnPrimary}>
              <Download className="h-4 w-4" />
              Download Image
            </a>
            <button
              onClick={() => {
                setResult(null);
                setPrompt('');
              }}
              className={styles.btnSecondary}
              type="button"
            >
              Generate Another
            </button>
          </div>

          {/* Prompt Display */}
          <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
            <p className="text-xs font-medium text-gray-500 mb-1">Your Prompt:</p>
            <p className="text-sm text-gray-700">{prompt}</p>
          </div>
        </div>
      )}

      {/* Tips */}
      {!result && !loading && (
        <div className={`${styles.card} p-6 bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-100`}>
          <div className="flex gap-3">
            <div className="flex-shrink-0">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Sparkles className="h-5 w-5 text-blue-600" />
              </div>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-gray-900 mb-2">Tips for better results:</h4>
              <ul className="text-sm text-gray-700 space-y-1">
                <li>• Be specific about style (photorealistic, digital art, oil painting, etc.)</li>
                <li>• Include details about lighting, colors, and mood</li>
                <li>• Describe composition and perspective</li>
                <li>• Mention quality keywords like &quot;highly detailed&quot; or &quot;8k resolution&quot;</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
