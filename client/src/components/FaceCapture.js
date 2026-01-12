








// import React, { useRef, useState } from 'react';
// import Webcam from 'react-webcam';

// const videoConstraints = {
//   width: { ideal: 320 },
//   height: { ideal: 240 },
//   facingMode: 'user'
// };

// const FaceCapture = ({ onCapture, onError, disabled, isCapturing }) => {
//   const webcamRef = useRef(null);
//   const [capturing, setCapturing] = useState(false);
//   const [ready, setReady] = useState(false);
//   const [preview, setPreview] = useState(null);
//   const [cameraError, setCameraError] = useState(null);

//   const wait = (ms) => new Promise(res => setTimeout(res, ms));

//   const stopStream = () => {
//     try {
//       const stream = webcamRef.current && (webcamRef.current.stream || webcamRef.current.video?.srcObject);
//       if (stream && stream.getTracks) {
//         stream.getTracks().forEach(t => t.stop());
//       }
//     } catch (_) {}
//   };

//   const handleCapture = async () => {
//     try {
//       setCapturing(true);
//       setCameraError(null);

//       if (!ready) {
//         await wait(200);
//       }

//       let imageSrc = null;
//       for (let i = 0; i < 10; i += 1) {
//         imageSrc = webcamRef.current?.getScreenshot();
//         if (imageSrc) break;
//         await wait(100);
//       }

//       if (!imageSrc) throw new Error('Unable to capture image from camera');

//       setPreview(imageSrc);
//       onCapture?.(imageSrc);
      
//       stopStream();
//       setReady(false);
//     } catch (e) {
//       const errorMsg = 'Face capture failed. Please ensure camera access and try again.';
//       setCameraError(errorMsg);
//       onError?.(e);
//     } finally {
//       setCapturing(false);
//     }
//   };

//   const handleRetake = () => {
//     setPreview(null);
//     setCameraError(null);
//     setReady(false);
//   };

//   const handleCameraError = (error) => {
//     setReady(false);
//     const errorMsg = 'Camera access denied. Please allow camera permissions for face verification.';
//     setCameraError(errorMsg);
//     onError?.(error);
//   };

//   return (
//     <div className="eci-face-capture">
//       <div className="eci-face-capture-header">
//         <h4>🆔 ECI Face ID Verification</h4>
//         <p>Secure biometric authentication for voting</p>
//       </div>

//       {preview ? (
//         <div className="eci-face-preview-mode">
//           <div className="eci-preview-container">
//             <img 
//               src={preview} 
//               alt="ECI Face Verification Preview" 
//               className="eci-face-preview-image"
//             />
//             <div className="eci-preview-overlay">
//               <div className="eci-preview-success">✅ Face Captured Successfully</div>
//             </div>
//           </div>
//           <button
//             type="button"
//             onClick={handleRetake}
//             className="eci-btn eci-btn-outline eci-retake-btn"
//           >
//             🔄 Retake Photo
//           </button>
//         </div>
//       ) : (
//         <div className="eci-face-capture-mode">
//           {cameraError ? (
//             <div className="eci-camera-error">
//               <div className="eci-error-icon">❌</div>
//               <div className="eci-error-message">{cameraError}</div>
//               <button
//                 onClick={() => window.location.reload()}
//                 className="eci-btn eci-btn-primary"
//               >
//                 🔄 Reload Camera
//               </button>
//             </div>
//           ) : (
//             <>
//               <div className="eci-camera-container">
//                 <Webcam
//                   audio={false}
//                   ref={webcamRef}
//                   screenshotFormat="image/jpeg"
//                   screenshotQuality={0.7}
//                   videoConstraints={videoConstraints}
//                   mirrored
//                   onUserMedia={() => setReady(true)}
//                   onUserMediaError={handleCameraError}
//                   className="eci-camera-feed"
//                 />
//                 <div className="eci-camera-overlay">
//                   <div className="eci-face-guide"></div>
//                   <div className="eci-camera-status">
//                     {ready ? '🟢 Camera Ready' : '🟡 Initializing...'}
//                   </div>
//                 </div>
//               </div>
              
//               <button
//                 type="button"
//                 onClick={handleCapture}
//                 disabled={disabled || capturing || isCapturing || !ready}
//                 className={`eci-capture-btn ${
//                   disabled || capturing || !ready ? 'eci-btn-disabled' : 'eci-btn-primary'
//                 }`}
//               >
//                 {capturing ? (
//                   <>
//                     <span className="eci-loading-spinner"></span>
//                     Capturing Face...
//                   </>
//                 ) : !ready ? (
//                   '📷 Initializing Camera...'
//                 ) : (
//                   '📸 Capture Face ID'
//                 )}
//               </button>
//             </>
//           )}
//         </div>
//       )}

//       <div className="eci-face-capture-instructions">
//         <h5>📋 ECI Verification Guidelines:</h5>
//         <ul>
//           <li>✅ Ensure good lighting on your face</li>
//           <li>✅ Remove sunglasses or hats</li>
//           <li>✅ Look directly into the camera</li>
//           <li>✅ Keep a neutral expression</li>
//           <li>✅ Position face within the circle</li>
//         </ul>
//       </div>
//     </div>
//   );
// };

// export default FaceCapture;



import React, { useRef, useState, useEffect } from 'react';
import Webcam from 'react-webcam';
import LoadingSpinner from './LoadingSpinner';

const videoConstraints = {
  width: { ideal: 320 },
  height: { ideal: 240 },
  facingMode: 'user'
};

const FaceCapture = ({ onCapture, onError, disabled }) => {
  const webcamRef = useRef(null);
  const [capturing, setCapturing] = useState(false);
  const [ready, setReady] = useState(false);
  const [preview, setPreview] = useState(null);
  const [cameraError, setCameraError] = useState(null);
  const [hasCamera, setHasCamera] = useState(true);

  // Check if camera is available
  useEffect(() => {
    const checkCamera = async () => {
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoDevices = devices.filter(device => device.kind === 'videoinput');
        setHasCamera(videoDevices.length > 0);
        
        if (videoDevices.length === 0) {
          setCameraError('No camera found on this device.');
          onError?.('No camera found');
        }
      } catch (error) {
        console.error('Error checking camera:', error);
        setHasCamera(false);
        setCameraError('Cannot access camera. Please check permissions.');
      }
    };

    checkCamera();
  }, [onError]);

  const wait = (ms) => new Promise(res => setTimeout(res, ms));

  const handleCapture = async () => {
    try {
      setCapturing(true);
      setCameraError(null);

      if (!ready) {
        await wait(500);
      }

      let imageSrc = null;
      let attempts = 0;
      
      // Try multiple times to capture
      while (attempts < 5 && !imageSrc) {
        imageSrc = webcamRef.current?.getScreenshot();
        if (imageSrc) break;
        await wait(200);
        attempts++;
      }

      if (!imageSrc) {
        throw new Error('Unable to capture image from camera. Please try again.');
      }

      setPreview(imageSrc);
      onCapture?.(imageSrc);
      
    } catch (error) {
      console.error('Capture error:', error);
      const errorMsg = error.message || 'Face capture failed. Please ensure camera access and try again.';
      setCameraError(errorMsg);
      onError?.(error);
    } finally {
      setCapturing(false);
    }
  };

  const handleRetake = () => {
    setPreview(null);
    setCameraError(null);
    // Don't reset ready state to maintain camera stream
  };

  const handleCameraError = (error) => {
    console.error('Camera error:', error);
    setReady(false);
    const errorMsg = 'Camera access denied. Please allow camera permissions for face verification.';
    setCameraError(errorMsg);
    onError?.(error);
  };

  const handleUserMedia = () => {
    setReady(true);
    setCameraError(null);
  };

  const requestCameraAccess = async () => {
    try {
      setCameraError(null);
      // Request camera permissions
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: videoConstraints 
      });
      
      // Stop the stream immediately to reset
      stream.getTracks().forEach(track => track.stop());
      
      // Reload the component
      setReady(false);
      setTimeout(() => {
        window.location.reload();
      }, 500);
      
    } catch (error) {
      console.error('Camera permission error:', error);
      setCameraError('Cannot access camera. Please check browser permissions and try again.');
    }
  };

  if (!hasCamera) {
    return (
      <div className="eci-face-capture-wrapper">
        <div className="eci-face-capture-header">
          <h4>ECI Face ID Verification</h4>
          <p>Secure biometric authentication for voting</p>
        </div>
        
        <div className="eci-camera-error">
          <div className="eci-error-icon">📷</div>
          <div className="eci-error-message">
            Camera not available on this device.
          </div>
          <p className="eci-error-help">
            Please use a device with a camera for Face ID verification.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="eci-face-capture-wrapper">
      <div className="eci-face-capture-header">
        <h4>ECI Face ID Verification</h4>
        <p>Secure biometric authentication for voting</p>
      </div>

      {preview ? (
        <div className="eci-face-preview-mode">
          <div className="eci-preview-container">
            <img 
              src={preview} 
              alt="Face preview" 
              className="eci-face-preview-image"
            />
            <div className="eci-preview-overlay">
              <div className="eci-preview-success">✅ Face Captured Successfully</div>
            </div>
          </div>
          <button
            type="button"
            onClick={handleRetake}
            className="eci-btn eci-btn-outline"
          >
            🔄 Retake Photo
          </button>
        </div>
      ) : (
        <div className="eci-face-capture-mode">
          {cameraError ? (
            <div className="eci-camera-error">
              <div className="eci-error-icon">❌</div>
              <div className="eci-error-message">{cameraError}</div>
              <button
                onClick={requestCameraAccess}
                className="eci-btn eci-btn-primary"
              >
                📷 Allow Camera Access
              </button>
              <button
                onClick={() => window.location.reload()}
                className="eci-btn eci-btn-outline"
              >
                🔄 Reload Page
              </button>
            </div>
          ) : (
            <>
              <div className="eci-camera-container">
                <Webcam
                  audio={false}
                  ref={webcamRef}
                  screenshotFormat="image/jpeg"
                  screenshotQuality={0.8}
                  videoConstraints={videoConstraints}
                  mirrored={true}
                  onUserMedia={handleUserMedia}
                  onUserMediaError={handleCameraError}
                  className="eci-camera-feed"
                  style={{
                    width: '100%',
                    height: 'auto',
                    display: ready ? 'block' : 'none'
                  }}
                />
                {!ready && !cameraError && (
                  <div className="eci-camera-loading">
                    <LoadingSpinner size="medium" text="Initializing Camera..." />
                  </div>
                )}
                <div className="eci-camera-overlay">
                  <div className="eci-face-guide"></div>
                  <div className="eci-camera-status">
                    {ready ? '🟢 Camera Ready - Position your face in the circle' : '🟡 Initializing Camera...'}
                  </div>
                </div>
              </div>
              
              <button
                type="button"
                onClick={handleCapture}
                disabled={disabled || capturing || !ready}
                className="eci-btn eci-btn-primary eci-capture-btn"
              >
                {capturing ? (
                  <LoadingSpinner size="small" text="Capturing..." />
                ) : !ready ? (
                  '⏳ Camera Loading...'
                ) : (
                  '📸 Capture Face ID'
                )}
              </button>
            </>
          )}
        </div>
      )}

      <div className="eci-face-instructions">
        <h5>📋 ECI Verification Guidelines:</h5>
        <ul>
          <li>✅ Ensure good lighting on your face</li>
          <li>✅ Remove sunglasses or hats</li>
          <li>✅ Look directly into the camera</li>
          <li>✅ Keep a neutral expression</li>
          <li>✅ Position face within the circle</li>
        </ul>
      </div>
    </div>
  );
};

export default FaceCapture;