import React, { useRef, useState, useEffect, useCallback } from 'react';
import Webcam from 'react-webcam';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, CheckCircle, AlertCircle, RotateCcw, Eye, EyeOff } from 'lucide-react';
import './EnhancedFaceCapture.css';

const EnhancedFaceCapture = ({ 
  onCapture, 
  onLivenessCheck, 
  mode = 'single', // 'single' or 'sequence'
  enableLiveness = false,
  qualityThreshold = 0.7,
  className = ''
}) => {
  const webcamRef = useRef(null);
  const [capturedImages, setCapturedImages] = useState([]);
  const [isCapturing, setIsCapturing] = useState(false);
  const [captureCount, setCaptureCount] = useState(0);
  const [quality, setQuality] = useState(null);
  const [livenessResult, setLivenessResult] = useState(null);
  const [error, setError] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [captureSequence, setCaptureSequence] = useState([]);
  const [sequenceIndex, setSequenceIndex] = useState(0);

  // Liveness detection sequence configuration
  const SEQUENCE_LENGTH = 5;
  const SEQUENCE_INTERVAL = 500; // ms between captures

  const videoConstraints = {
    width: 640,
    height: 480,
    facingMode: "user",
    frameRate: 30
  };

  // Quality assessment function
  const assessImageQuality = useCallback(async (imageData) => {
    try {
      const response = await fetch('/api/face/assess-quality', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('eci_token')}`
        },
        body: JSON.stringify({ image: imageData })
      });

      if (response.ok) {
        const result = await response.json();
        return result.quality;
      }
      return null;
    } catch (error) {
      console.warn('Quality assessment failed:', error);
      return null;
    }
  }, []);

  // Capture single image
  const captureImage = useCallback(async () => {
    if (!webcamRef.current) return;

    setIsCapturing(true);
    setError(null);

    try {
      const imageSrc = webcamRef.current.getScreenshot();
      
      if (!imageSrc) {
        throw new Error('Failed to capture image');
      }

      // Assess quality
      const qualityResult = await assessImageQuality(imageSrc);
      setQuality(qualityResult);

      if (qualityResult && qualityResult.score < qualityThreshold * 100) {
        throw new Error(`Image quality too low: ${qualityResult.reasons?.join(', ')}`);
      }

      const capturedImage = {
        data: imageSrc,
        timestamp: Date.now(),
        quality: qualityResult,
        index: captureCount
      };

      setCapturedImages([capturedImage]);
      setShowPreview(true);

      // Call parent callback
      if (onCapture) {
        onCapture(capturedImage);
      }

    } catch (error) {
      setError(error.message);
      console.error('Capture error:', error);
    } finally {
      setIsCapturing(false);
    }
  }, [webcamRef, captureCount, qualityThreshold, onCapture, assessImageQuality]);

  // Capture sequence for liveness detection
  const captureSequence = useCallback(async () => {
    if (!webcamRef.current) return;

    setIsCapturing(true);
    setError(null);
    setCaptureSequence([]);
    setSequenceIndex(0);

    try {
      const sequence = [];
      
      for (let i = 0; i < SEQUENCE_LENGTH; i++) {
        const imageSrc = webcamRef.current.getScreenshot();
        
        if (!imageSrc) {
          throw new Error(`Failed to capture frame ${i + 1}`);
        }

        const capturedFrame = {
          data: imageSrc,
          timestamp: Date.now(),
          index: i
        };

        sequence.push(capturedFrame);
        setCaptureSequence([...sequence]);
        setSequenceIndex(i + 1);

        // Wait between captures
        if (i < SEQUENCE_LENGTH - 1) {
          await new Promise(resolve => setTimeout(resolve, SEQUENCE_INTERVAL));
        }
      }

      // Process liveness detection
      setIsProcessing(true);
      const livenessResult = await processLivenessDetection(sequence);
      setLivenessResult(livenessResult);

      if (livenessResult.isLive) {
        setCapturedImages(sequence);
        setShowPreview(true);
        
        if (onLivenessCheck) {
          onLivenessCheck(livenessResult);
        }
      } else {
        throw new Error(`Liveness check failed: ${livenessResult.reason}`);
      }

    } catch (error) {
      setError(error.message);
      console.error('Sequence capture error:', error);
    } finally {
      setIsCapturing(false);
      setIsProcessing(false);
    }
  }, [webcamRef, onLivenessCheck]);

  // Process liveness detection
  const processLivenessDetection = async (sequence) => {
    try {
      const response = await fetch('/api/face/liveness-check', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('eci_token')}`
        },
        body: JSON.stringify({ 
          sequence: sequence.map(frame => frame.data),
          enableBlinkDetection: true,
          enableMovementDetection: true,
          enableTextureAnalysis: true
        })
      });

      if (response.ok) {
        return await response.json();
      } else {
        throw new Error('Liveness detection service unavailable');
      }
    } catch (error) {
      console.error('Liveness detection error:', error);
      return {
        isLive: false,
        confidence: 0,
        reason: 'Liveness detection failed'
      };
    }
  };

  // Reset capture state
  const resetCapture = useCallback(() => {
    setCapturedImages([]);
    setCaptureSequence([]);
    setSequenceIndex(0);
    setQuality(null);
    setLivenessResult(null);
    setError(null);
    setShowPreview(false);
    setIsProcessing(false);
  }, []);

  // Handle capture based on mode
  const handleCapture = useCallback(() => {
    if (mode === 'sequence' && enableLiveness) {
      captureSequence();
    } else {
      captureImage();
    }
  }, [mode, enableLiveness, captureSequence, captureImage]);

  // Auto-capture for sequence mode
  useEffect(() => {
    if (mode === 'sequence' && enableLiveness && !isCapturing && !showPreview) {
      const timer = setTimeout(() => {
        handleCapture();
      }, 2000); // Auto-start after 2 seconds

      return () => clearTimeout(timer);
    }
  }, [mode, enableLiveness, isCapturing, showPreview, handleCapture]);

  return (
    <div className={`enhanced-face-capture ${className}`}>
      <div className="capture-container">
        {/* Webcam Feed */}
        <div className="webcam-container">
          <Webcam
            ref={webcamRef}
            audio={false}
            screenshotFormat="image/jpeg"
            videoConstraints={videoConstraints}
            className="webcam-feed"
          />
          
          {/* Overlay indicators */}
          <div className="capture-overlay">
            {mode === 'sequence' && enableLiveness && (
              <div className="sequence-indicator">
                <div className="sequence-progress">
                  {Array.from({ length: SEQUENCE_LENGTH }, (_, i) => (
                    <div
                      key={i}
                      className={`sequence-dot ${i < sequenceIndex ? 'active' : ''}`}
                    />
                  ))}
                </div>
                <span className="sequence-text">
                  {isCapturing ? `Capturing ${sequenceIndex}/${SEQUENCE_LENGTH}` : 'Ready for liveness check'}
                </span>
              </div>
            )}

            {/* Quality indicator */}
            {quality && (
              <div className="quality-indicator">
                <div className={`quality-score ${quality.score >= qualityThreshold * 100 ? 'good' : 'poor'}`}>
                  Quality: {Math.round(quality.score)}%
                </div>
              </div>
            )}

            {/* Liveness result */}
            {livenessResult && (
              <div className="liveness-indicator">
                <div className={`liveness-result ${livenessResult.isLive ? 'live' : 'not-live'}`}>
                  {livenessResult.isLive ? (
                    <>
                      <CheckCircle size={20} />
                      <span>Live</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle size={20} />
                      <span>Not Live</span>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="capture-controls">
          {!showPreview && (
            <motion.button
              className="capture-button"
              onClick={handleCapture}
              disabled={isCapturing || isProcessing}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {isCapturing || isProcessing ? (
                <div className="loading-spinner" />
              ) : (
                <Camera size={24} />
              )}
              <span>
                {mode === 'sequence' && enableLiveness 
                  ? 'Start Liveness Check' 
                  : 'Capture Face'
                }
              </span>
            </motion.button>
          )}

          {showPreview && (
            <div className="preview-controls">
              <motion.button
                className="retry-button"
                onClick={resetCapture}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <RotateCcw size={20} />
                <span>Retry</span>
              </motion.button>

              <motion.button
                className="confirm-button"
                onClick={() => {
                  if (onCapture) {
                    onCapture(mode === 'sequence' ? capturedImages : capturedImages[0]);
                  }
                }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <CheckCircle size={20} />
                <span>Confirm</span>
              </motion.button>
            </div>
          )}
        </div>

        {/* Error Display */}
        <AnimatePresence>
          {error && (
            <motion.div
              className="error-message"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <AlertCircle size={20} />
              <span>{error}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Instructions */}
        <div className="capture-instructions">
          {mode === 'sequence' && enableLiveness ? (
            <div className="liveness-instructions">
              <h4>Liveness Detection</h4>
              <ul>
                <li>Look directly at the camera</li>
                <li>Blink naturally during capture</li>
                <li>Keep your head still</li>
                <li>Ensure good lighting</li>
              </ul>
            </div>
          ) : (
            <div className="single-capture-instructions">
              <h4>Face Capture</h4>
              <ul>
                <li>Look directly at the camera</li>
                <li>Ensure your face is well-lit</li>
                <li>Keep your face centered</li>
                <li>Remove glasses if possible</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EnhancedFaceCapture;
