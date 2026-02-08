// frontend/src/components/ImageUploader.jsx
'use client';

import { useState, useRef } from 'react';
import { Upload, X, Image as ImageIcon } from 'lucide-react';

const styles = {
  btnPrimary:
    'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed bg-indigo-600 text-white hover:bg-indigo-700 focus:ring-indigo-500 shadow-sm hover:shadow-md',
  btnSecondary:
    'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 focus:ring-gray-400',
};

export default function ImageUploader({ onFileSelect, accept = 'image/*' }) {
  const [preview, setPreview] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files && e.target.files[0];
    processFile(selectedFile);
  };

  const processFile = (selectedFile) => {
    if (!selectedFile) return;

    if (selectedFile.size > 10 * 1024 * 1024) {
      alert('File too large (max 10MB)');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result);
    reader.readAsDataURL(selectedFile);
    onFileSelect(selectedFile);
  };

  const clearFile = () => {
    setPreview(null);
    onFileSelect(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files[0]) {
      processFile(files[0]);
    }
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={handleFileChange}
        id="file-upload"
      />

      {!preview ? (
        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`
            relative border-2 border-dashed rounded-xl p-12 text-center cursor-pointer
            transition-all duration-200 group
            ${isDragging ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300 hover:border-indigo-400 hover:bg-gray-50'}
          `}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              inputRef.current?.click();
            }
          }}
        >
          <div className="flex flex-col items-center gap-3">
            <div
              className={`
                p-4 rounded-full transition-all duration-200
                ${isDragging ? 'bg-indigo-100' : 'bg-gray-100 group-hover:bg-indigo-50'}
              `}
            >
              {isDragging ? (
                <ImageIcon className="h-8 w-8 text-indigo-600" />
              ) : (
                <Upload className="h-8 w-8 text-gray-400 group-hover:text-indigo-600 transition-colors" />
              )}
            </div>

            <div>
              <p className="text-base font-semibold text-gray-900 mb-1">
                {isDragging ? 'Drop your image here' : 'Click to upload or drag and drop'}
              </p>
              <p className="text-sm text-gray-500">PNG, JPG, WEBP up to 10MB</p>
            </div>

            <div className="mt-2">
              <span className="inline-flex items-center px-4 py-2 rounded-lg bg-white border border-gray-300 text-sm font-medium text-gray-700 shadow-sm group-hover:border-indigo-300 group-hover:text-indigo-700 transition-colors">
                Browse Files
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="relative group">
          <div className="relative overflow-hidden rounded-xl border-2 border-gray-200 bg-gray-50">
            <img src={preview} alt="Preview" className="w-full h-auto max-h-96 object-contain" />

            {/* Overlay on hover */}
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
              <button onClick={clearFile} className={styles.btnPrimary} aria-label="Remove file" type="button">
                <X className="h-4 w-4" />
                Remove
              </button>
              <button
                onClick={() => inputRef.current?.click()}
                className={`${styles.btnSecondary} bg-white`}
                aria-label="Change file"
                type="button"
              >
                <Upload className="h-4 w-4" />
                Change
              </button>
            </div>
          </div>

          {/* Quick remove button */}
          <button
            onClick={clearFile}
            className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur-sm rounded-lg shadow-lg hover:bg-white transition-colors border border-gray-200"
            aria-label="Remove file"
            type="button"
          >
            <X className="h-4 w-4 text-gray-600" />
          </button>
        </div>
      )}
    </div>
  );
}
