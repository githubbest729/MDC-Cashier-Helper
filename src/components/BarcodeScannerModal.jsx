import { useState } from 'react';
import BarcodeScanner from 'react-qr-barcode-scanner';

export default function BarcodeScannerModal({ onClose, onScan }) {
  const [error, setError] = useState('');

  const handleUpdate = (err, result) => {
    if (result) {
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
      {/* Changed bg-white to bg-base-100 and text to base-content */}
      <div className="w-full max-w-md bg-base-100 text-base-content rounded-2xl p-4 shadow-xl">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-lg font-bold">Scan Barcode</h3>
          <button 
            onClick={onClose} 
            className="btn btn-ghost btn-sm btn-circle text-xl"
            aria-label="Close scanner"
          >
            ✕
          </button>
        </div>

        {error ? (
          <div className="p-4 bg-error/10 text-error rounded-lg text-sm mb-3">
            {error}
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-base-300 bg-black">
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

        <p className="text-xs text-center opacity-70 mt-3">
          Point the camera at the barcode on the medicine box.
        </p>
      </div>
    </div>
  );
}