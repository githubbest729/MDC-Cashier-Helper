import { useState } from 'react';
import BarcodeScanner from 'react-qr-barcode-scanner';

export default function BarcodeScannerModal({ onClose, onScan }) {
  const [error, setError] = useState('');

  const handleUpdate = (err, result) => {
    if (result) {
      // Pass the scanned text back to the Medicine page
      onScan(result.text);
      onClose(); 
    }
  };

  const handleError = (err) => {
    if (err.name === 'NotAllowedError') {
      setError('Camera permission denied. Please allow camera access in your browser settings.');
    } else {
      setError('Could not access the camera. Please check your device.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <div className="w-full max-w-md bg-white rounded-2xl p-4 shadow-xl">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-lg font-bold text-gray-800">Scan Barcode</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 font-bold text-xl">
            ✕
          </button>
        </div>

        {error ? (
          <div className="p-4 bg-red-50 text-red-700 rounded-lg text-sm mb-3">
            {error}
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-gray-200">
            {/* The scanner component fills the container */}
            <BarcodeScanner
              width="100%"
              height="300px"
              facingMode="environment" // Uses the rear camera
              onUpdate={handleUpdate}
              onError={handleError}
              delay={300} // Scan interval in ms
            />
          </div>
        )}

        <p className="text-xs text-center text-gray-500 mt-3">
          Point the camera at the barcode on the medicine box.
        </p>
      </div>
    </div>
  );
}