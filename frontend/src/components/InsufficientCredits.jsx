// components/InsufficientCredits.jsx
'use client';

import { AlertCircle, CreditCard, Sparkles } from 'lucide-react';
import { useState } from 'react';
import BuyCredits from './BuyCredits';

const InsufficientCredits = ({ isOpen, onClose, requiredCredits, currentCredits, operationType }) => {
  const [showBuyModal, setShowBuyModal] = useState(false);

  if (!isOpen) return null;

  const neededCredits = requiredCredits - currentCredits;

  const operationNames = {
    'text-to-image': 'Text to Image Generation',
    'background-removal': 'Background Removal',
    'enhancement': 'Image Enhancement',
    'resize': 'Image Resize',
    'crop': 'Image Crop',
    'convert': 'Format Conversion'
  };

  return (
    <>
      <div className="fixed inset-0 z-50 overflow-y-auto">
        {/* Backdrop */}
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
          onClick={onClose}
        />

        {/* Modal */}
        <div className="flex min-h-full items-center justify-center p-4">
          <div className="relative bg-white rounded-2xl shadow-xl max-w-md w-full animate-scale-in">
            {/* Icon */}
            <div className="flex justify-center pt-8">
              <div className="p-4 bg-gradient-to-r from-orange-100 to-red-100 rounded-full">
                <AlertCircle className="h-12 w-12 text-orange-600" />
              </div>
            </div>

            {/* Content */}
            <div className="p-8 text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Insufficient Credits
              </h2>
              <p className="text-gray-600 mb-6">
                You need more credits to use {operationNames[operationType] || 'this feature'}
              </p>

              {/* Credit Info */}
              <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-6 mb-6 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Current Balance:</span>
                  <span className="font-semibold text-gray-900">{currentCredits} credits</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Required:</span>
                  <span className="font-semibold text-orange-600">{requiredCredits} credits</span>
                </div>
                <div className="border-t border-gray-300 pt-3 flex items-center justify-between">
                  <span className="text-gray-900 font-medium">You Need:</span>
                  <span className="text-lg font-bold text-indigo-600">+{neededCredits} credits</span>
                </div>
              </div>

              {/* Info Box */}
              <div className="bg-blue-50 rounded-lg p-4 mb-6 text-left">
                <div className="flex gap-3">
                  <Sparkles className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-gray-700">
                    <p className="font-semibold text-gray-900 mb-1">Why credits?</p>
                    <p className="text-xs">
                      Credits let you use our AI-powered tools. Each operation costs a specific number of credits based on processing complexity.
                    </p>
                  </div>
                </div>
              </div>

              {/* Buttons */}
              <div className="flex flex-col gap-3">
                <button
                  onClick={() => {
                    onClose();
                    setShowBuyModal(true);
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all"
                >
                  <CreditCard className="h-5 w-5" />
                  Buy Credits Now
                </button>
                <button
                  onClick={onClose}
                  className="w-full px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors"
                >
                  Maybe Later
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Buy Credits Modal */}
      <BuyCredits
        isOpen={showBuyModal}
        onClose={() => setShowBuyModal(false)}
        onSuccess={() => {
          setShowBuyModal(false);
          onClose();
        }}
      />
    </>
  );
};

export default InsufficientCredits;