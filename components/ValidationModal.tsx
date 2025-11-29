import React, { useState } from 'react';
import { QrCode, CheckCircle, Store } from './IconComponents';
import { Partner } from '../types';

interface ValidationModalProps {
  partner: Partner;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ValidationModal: React.FC<ValidationModalProps> = ({ partner, onConfirm, onCancel }) => {
  const [isValidating, setIsValidating] = useState(false);

  const handleValidation = () => {
    setIsValidating(true);
    // Simulate API call
    setTimeout(() => {
      setIsValidating(false);
      onConfirm();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-4">
      <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full max-w-md p-6 animate-slide-up">
        
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Store className="w-8 h-8 text-red-800" />
          </div>
          <h3 className="text-xl font-bold text-gray-900">Partner Handover</h3>
          <p className="text-gray-500 text-sm mt-1">Closest pickup point: {partner.name}</p>
          <p className="text-gray-600 text-xs mt-2">{partner.address} • {partner.distance}</p>
        </div>

        <div className="space-y-3">
          <button 
            onClick={handleValidation}
            disabled={isValidating}
            className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all ${
              !isValidating
                ? 'bg-red-700 text-white hover:bg-red-800 shadow-lg hover:shadow-xl' 
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            {isValidating ? (
              <span className="animate-pulse">Confirming handover...</span>
            ) : (
              <>
                <CheckCircle className="w-5 h-5" />
                Partner Confirmed
              </>
            )}
          </button>
          
          <button 
            onClick={onCancel}
            className="w-full py-3 text-gray-500 font-medium hover:text-black transition-colors"
          >
            Cancel
          </button>
        </div>

        <div className="mt-6 text-center">
          <p className="text-xs text-gray-400">The partner will scan the QR code or enter the tracking ID on their device</p>
        </div>
      </div>
    </div>
  );
};