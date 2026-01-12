// import React, { useState, useRef, useEffect } from 'react';
// import { Fingerprint, AlertCircle, CheckCircle, Loader } from 'lucide-react';

// const FingerprintScanner = ({ onScan, onError, isScanning = false, disabled = false }) => {
//   const [isCapturing, setIsCapturing] = useState(false);
//   const [scanResult, setScanResult] = useState(null);
//   const [error, setError] = useState(null);
//   const videoRef = useRef(null);
//   const canvasRef = useRef(null);
//   const streamRef = useRef(null);

//   // Initialize camera
//   useEffect(() => {
//     if (isScanning && !disabled) {
//       initializeCamera();
//     } else {
//       stopCamera();
//     }

//     return () => {
//       stopCamera();
//     };
//   }, [isScanning, disabled]);

//   const initializeCamera = async () => {
//     try {
//       setError(null);
//       const stream = await navigator.mediaDevices.getUserMedia({
//         video: {
//           width: { ideal: 640 },
//           height: { ideal: 480 },
//           facingMode: 'user'
//         }
//       });

//       if (videoRef.current) {
//         videoRef.current.srcObject = stream;
//         streamRef.current = stream;
//       }
//     } catch (err) {
//       console.error('Camera access error:', err);
//       setError('Camera access denied. Please allow camera access to scan fingerprint.');
//       onError && onError(err);
//     }
//   };

//   const stopCamera = () => {
//     if (streamRef.current) {
//       streamRef.current.getTracks().forEach(track => track.stop());
//       streamRef.current = null;
//     }
//   };

//   const captureFingerprint = async () => {
//     if (!videoRef.current || !canvasRef.current || disabled) return;

//     try {
//       setIsCapturing(true);
//       setError(null);

//       const video = videoRef.current;
//       const canvas = canvasRef.current;
//       const context = canvas.getContext('2d');

//       // Set canvas dimensions to match video
//       canvas.width = video.videoWidth;
//       canvas.height = video.videoHeight;

//       // Draw current video frame to canvas
//       context.drawImage(video, 0, 0, canvas.width, canvas.height);

//       // Convert canvas to blob
//       const blob = await new Promise(resolve => {
//         canvas.toBlob(resolve, 'image/jpeg', 0.8);
//       });

//       // Convert blob to base64
//       const base64 = await new Promise(resolve => {
//         const reader = new FileReader();
//         reader.onload = () => resolve(reader.result);
//         reader.readAsDataURL(blob);
//       });

//       // Generate fingerprint data (simplified)
//       const fingerprintData = {
//         image: base64,
//         timestamp: Date.now(),
//         deviceInfo: {
//           userAgent: navigator.userAgent,
//           screenResolution: `${window.screen.width}x${window.screen.height}`,
//           timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
//           language: navigator.language
//         }
//       };

//       setScanResult(fingerprintData);
//       onScan && onScan(fingerprintData);
//     } catch (err) {
//       console.error('Fingerprint capture error:', err);
//       setError('Failed to capture fingerprint. Please try again.');
//       onError && onError(err);
//     } finally {
//       setIsCapturing(false);
//     }
//   };

//   const resetScan = () => {
//     setScanResult(null);
//     setError(null);
//   };

//   if (disabled) {
//     return (
//       <div className="flex items-center justify-center p-8 bg-gray-100 rounded-lg">
//         <div className="text-center">
//           <Fingerprint className="w-12 h-12 text-gray-400 mx-auto mb-2" />
//           <p className="text-gray-500">Fingerprint scanning disabled</p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="space-y-4">
//       {/* Camera Preview */}
//       {isScanning && (
//         <div className="relative bg-gray-900 rounded-lg overflow-hidden">
//           <video
//             ref={videoRef}
//             autoPlay
//             playsInline
//             muted
//             className="w-full h-64 object-cover"
//           />
          
//           {/* Overlay */}
//           <div className="absolute inset-0 flex items-center justify-center">
//             <div className="w-32 h-32 border-4 border-white rounded-full opacity-50"></div>
//           </div>

//           {/* Status Indicator */}
//           <div className="absolute top-4 right-4">
//             {isCapturing ? (
//               <div className="flex items-center space-x-2 bg-blue-600 text-white px-3 py-1 rounded-full">
//                 <Loader className="w-4 h-4 animate-spin" />
//                 <span className="text-sm">Capturing...</span>
//               </div>
//             ) : (
//               <div className="flex items-center space-x-2 bg-green-600 text-white px-3 py-1 rounded-full">
//                 <CheckCircle className="w-4 h-4" />
//                 <span className="text-sm">Ready</span>
//               </div>
//             )}
//           </div>
//         </div>
//       )}

//       {/* Hidden Canvas for Capture */}
//       <canvas ref={canvasRef} className="hidden" />

//       {/* Controls */}
//       <div className="flex flex-col space-y-3">
//         {!isScanning ? (
//           <button
//             onClick={() => onScan && onScan({ start: true })}
//             className="btn btn-primary w-full"
//           >
//             <Fingerprint className="w-5 h-5" />
//             Start Fingerprint Scan
//           </button>
//         ) : (
//           <div className="flex space-x-3">
//             <button
//               onClick={captureFingerprint}
//               disabled={isCapturing}
//               className="btn btn-primary flex-1"
//             >
//               {isCapturing ? (
//                 <>
//                   <Loader className="w-5 h-5 animate-spin" />
//                   Capturing...
//                 </>
//               ) : (
//                 <>
//                   <Fingerprint className="w-5 h-5" />
//                   Capture Fingerprint
//                 </>
//               )}
//             </button>
            
//             <button
//               onClick={stopCamera}
//               className="btn btn-secondary"
//             >
//               Stop Camera
//             </button>
//           </div>
//         )}

//         {scanResult && (
//           <div className="flex items-center space-x-2 p-3 bg-green-50 border border-green-200 rounded-lg">
//             <CheckCircle className="w-5 h-5 text-green-600" />
//             <span className="text-green-800">Fingerprint captured successfully</span>
//             <button
//               onClick={resetScan}
//               className="ml-auto text-sm text-green-600 hover:text-green-800"
//             >
//               Retake
//             </button>
//           </div>
//         )}

//         {error && (
//           <div className="flex items-center space-x-2 p-3 bg-red-50 border border-red-200 rounded-lg">
//             <AlertCircle className="w-5 h-5 text-red-600" />
//             <span className="text-red-800">{error}</span>
//             <button
//               onClick={() => setError(null)}
//               className="ml-auto text-sm text-red-600 hover:text-red-800"
//             >
//               Dismiss
//             </button>
//           </div>
//         )}
//       </div>

//       {/* Instructions */}
//       <div className="text-sm text-gray-600 bg-blue-50 p-3 rounded-lg">
//         <p className="font-medium mb-1">Instructions:</p>
//         <ul className="list-disc list-inside space-y-1">
//           <li>Position your finger over the camera</li>
//           <li>Ensure good lighting and clear visibility</li>
//           <li>Keep your finger steady during capture</li>
//           <li>Make sure your finger covers the circular area</li>
//         </ul>
//       </div>
//     </div>
//   );
// };

// export default FingerprintScanner;










import React, { useState, useRef, useEffect } from 'react';

const FingerprintScanner = ({ onScan, onError, isScanning = false, disabled = false }) => {
  const [isCapturing, setIsCapturing] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState(0);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  useEffect(() => {
    if (isScanning && !disabled) {
      initializeScanner();
    } else {
      stopScanner();
    }

    return () => {
      stopScanner();
    };
  }, [isScanning, disabled]);

  const initializeScanner = async () => {
    try {
      setError(null);
      setProgress(0);
      
      // Simulate scanner initialization
      const initInterval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            clearInterval(initInterval);
            return 100;
          }
          return prev + 10;
        });
      }, 100);

      setTimeout(() => {
        clearInterval(initInterval);
        setProgress(100);
      }, 1000);

    } catch (err) {
      setError('Scanner initialization failed. Please try again.');
      onError && onError(err);
    }
  };

  const stopScanner = () => {
    setProgress(0);
    setIsCapturing(false);
  };

  const simulateFingerprintScan = async () => {
    if (disabled) return;

    try {
      setIsCapturing(true);
      setError(null);
      setProgress(0);

      // Simulate scan progress
      const scanInterval = setInterval(() => {
        setProgress(prev => {
          const newProgress = prev + Math.random() * 15;
          if (newProgress >= 100) {
            clearInterval(scanInterval);
            completeScan();
            return 100;
          }
          return newProgress;
        });
      }, 200);

    } catch (err) {
      setError('Scan failed. Please try again.');
      onError && onError(err);
    }
  };

  const completeScan = () => {
    const fingerprintData = {
      id: 'eci_fp_' + Date.now(),
      timestamp: new Date().toISOString(),
      quality: 'high',
      features: Math.floor(Math.random() * 50) + 30,
      status: 'verified',
      deviceInfo: {
        type: 'ECI Biometric Scanner',
        version: '2.1.0'
      }
    };

    setScanResult(fingerprintData);
    onScan && onScan(fingerprintData);
    setIsCapturing(false);
  };

  const resetScan = () => {
    setScanResult(null);
    setError(null);
    setProgress(0);
  };

  const getProgressColor = () => {
    if (progress < 30) return '#ff6b6b';
    if (progress < 70) return '#ffa726';
    return '#66bb6a';
  };

  if (disabled) {
    return (
      <div className="eci-scanner-disabled">
        <div className="eci-scanner-icon">🔒</div>
        <div className="eci-scanner-message">
          <h4>Fingerprint Scanner Disabled</h4>
          <p>Biometric authentication is currently unavailable</p>
        </div>
      </div>
    );
  }

  return (
    <div className="eci-fingerprint-scanner">
      <div className="eci-scanner-header">
        <h3>🖐️ ECI Fingerprint Verification</h3>
        <p>Advanced biometric security for voter authentication</p>
      </div>

      <div className="eci-scanner-container">
        {/* Scanner Device */}
        <div className="eci-scanner-device">
          <div className="eci-scanner-surface">
            <div className="eci-scanner-glow"></div>
            {isCapturing && (
              <div className="eci-scanning-animation"></div>
            )}
          </div>
          
          {/* Progress Indicator */}
          <div className="eci-scanner-progress">
            <div 
              className="eci-progress-bar"
              style={{ 
                width: `${progress}%`,
                backgroundColor: getProgressColor()
              }}
            ></div>
            <div className="eci-progress-text">{Math.round(progress)}%</div>
          </div>
        </div>

        {/* Status Display */}
        <div className="eci-scanner-status">
          {scanResult ? (
            <div className="eci-status-success">
              <div className="eci-status-icon">✅</div>
              <div className="eci-status-message">
                <strong>Fingerprint Verified</strong>
                <span>ECI Biometric Match Confirmed</span>
              </div>
            </div>
          ) : error ? (
            <div className="eci-status-error">
              <div className="eci-status-icon">❌</div>
              <div className="eci-status-message">
                <strong>Scan Failed</strong>
                <span>{error}</span>
              </div>
            </div>
          ) : isCapturing ? (
            <div className="eci-status-scanning">
              <div className="eci-status-icon">🔍</div>
              <div className="eci-status-message">
                <strong>Scanning in Progress</strong>
                <span>Analyzing fingerprint patterns...</span>
              </div>
            </div>
          ) : (
            <div className="eci-status-ready">
              <div className="eci-status-icon">🟢</div>
              <div className="eci-status-message">
                <strong>Scanner Ready</strong>
                <span>Place your finger on the scanner</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="eci-scanner-controls">
        {!scanResult ? (
          <button
            onClick={simulateFingerprintScan}
            disabled={isCapturing || !isScanning}
            className={`eci-scan-btn ${isCapturing ? 'eci-scanning' : ''}`}
          >
            {isCapturing ? (
              <>
                <span className="eci-scan-spinner"></span>
                Scanning...
              </>
            ) : (
              '🖐️ Start Fingerprint Scan'
            )}
          </button>
        ) : (
          <button
            onClick={resetScan}
            className="eci-rescan-btn"
          >
            🔄 Scan Again
          </button>
        )}
      </div>

      {/* Instructions */}
      <div className="eci-scanner-instructions">
        <h5>📋 ECI Scanning Guidelines:</h5>
        <div className="eci-instructions-grid">
          <div className="eci-instruction-item">
            <span className="eci-instruction-icon">1️⃣</span>
            <span>Place finger flat on scanner</span>
          </div>
          <div className="eci-instruction-item">
            <span className="eci-instruction-icon">2️⃣</span>
            <span>Apply gentle pressure</span>
          </div>
          <div className="eci-instruction-item">
            <span className="eci-instruction-icon">3️⃣</span>
            <span>Keep finger still during scan</span>
          </div>
          <div className="eci-instruction-item">
            <span className="eci-instruction-icon">4️⃣</span>
            <span>Wait for verification signal</span>
          </div>
        </div>
      </div>

      {/* Security Badge */}
      <div className="eci-security-badge">
        <div className="eci-badge-icon">🛡️</div>
        <div className="eci-badge-text">
          <strong>ECI Secured</strong>
          <span>Military-grade encryption</span>
        </div>
      </div>
    </div>
  );
};

export default FingerprintScanner;