const sharp = require('sharp');

// Enhanced Liveness Detection using Sharp and basic computer vision techniques
// This replaces OpenCV with a Node.js compatible solution
class LivenessDetectionService {
  constructor() {
    this.isInitialized = true; // Always initialized since we use Sharp
    this.faceDetectionThreshold = 0.5;
    this.minFaceSize = 100;
    this.maxFaceSize = 800;
    
    // Liveness detection parameters
    this.blinkThreshold = 0.3;
    this.movementThreshold = 5;
    this.sequenceLength = 5;
    this.frameInterval = 200;
  }

  /**
   * Convert base64 to image data
   */
  base64ToImageData(base64Data) {
    const buffer = Buffer.from(base64Data.replace(/^data:image\/[a-zA-Z]+;base64,/, ''), 'base64');
    return buffer;
  }

  /**
   * Detect faces in image using basic computer vision techniques
   */
  async detectFaces(base64Image) {
    try {
      const buffer = this.base64ToImageData(base64Image);
      const image = sharp(buffer);
      const { width, height } = await image.metadata();

      // Convert to grayscale for analysis
      const { data } = await image.grayscale().raw().toBuffer({ resolveWithObject: true });

      // Simple face detection using edge detection and region analysis
      const faces = await this.detectFacesInImage(data, width, height);

      return faces.map(face => ({
        boundingBox: {
          xCenter: face.x + face.width / 2,
          yCenter: face.y + face.height / 2,
          width: face.width / width,
          height: face.height / height
        },
        score: face.confidence
      }));

    } catch (error) {
      throw new Error(`Face detection failed: ${error.message}`);
    }
  }

  /**
   * Basic face detection algorithm using edge detection and region analysis
   */
  async detectFacesInImage(imageData, width, height) {
    const faces = [];
    
    // Apply edge detection
    const edges = this.detectEdges(imageData, width, height);
    
    // Find potential face regions using connected components
    const regions = this.findConnectedComponents(edges, width, height);
    
    // Filter regions that could be faces based on size and aspect ratio
    for (const region of regions) {
      const aspectRatio = region.width / region.height;
      const area = region.width * region.height;
      
      // Face-like characteristics: roughly square to oval, reasonable size
      if (aspectRatio > 0.6 && aspectRatio < 1.4 && 
          area > this.minFaceSize * this.minFaceSize && 
          area < this.maxFaceSize * this.maxFaceSize) {
        
        // Calculate confidence based on edge density and symmetry
        const confidence = this.calculateFaceConfidence(imageData, region, width, height);
        
        if (confidence > this.faceDetectionThreshold) {
          faces.push({
            x: region.x,
            y: region.y,
            width: region.width,
            height: region.height,
            confidence: confidence
          });
        }
      }
    }

    return faces;
  }

  /**
   * Simple edge detection using Sobel operator
   */
  detectEdges(imageData, width, height) {
    const edges = new Array(width * height).fill(0);
    
    // Sobel kernels
    const sobelX = [-1, 0, 1, -2, 0, 2, -1, 0, 1];
    const sobelY = [-1, -2, -1, 0, 0, 0, 1, 2, 1];
    
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        let gx = 0, gy = 0;
        
        // Apply Sobel kernels
        for (let ky = -1; ky <= 1; ky++) {
          for (let kx = -1; kx <= 1; kx++) {
            const idx = (y + ky) * width + (x + kx);
            const kernelIdx = (ky + 1) * 3 + (kx + 1);
            gx += imageData[idx] * sobelX[kernelIdx];
            gy += imageData[idx] * sobelY[kernelIdx];
          }
        }
        
        const magnitude = Math.sqrt(gx * gx + gy * gy);
        edges[y * width + x] = magnitude > 50 ? 255 : 0; // Threshold for edge detection
      }
    }
    
    return edges;
  }

  /**
   * Find connected components in edge image
   */
  findConnectedComponents(edges, width, height) {
    const visited = new Array(width * height).fill(false);
    const regions = [];
    
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = y * width + x;
        if (!visited[idx] && edges[idx] > 0) {
          const region = this.floodFill(edges, visited, x, y, width, height);
          if (region.width > 20 && region.height > 20) { // Minimum region size
            regions.push(region);
          }
        }
      }
    }
    
    return regions;
  }

  /**
   * Flood fill algorithm to find connected components
   */
  floodFill(edges, visited, startX, startY, width, height) {
    const stack = [{ x: startX, y: startY }];
    let minX = startX, maxX = startX, minY = startY, maxY = startY;
    
    while (stack.length > 0) {
      const { x, y } = stack.pop();
      const idx = y * width + x;
      
      if (x < 0 || x >= width || y < 0 || y >= height || visited[idx] || edges[idx] === 0) {
        continue;
      }
      
      visited[idx] = true;
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
      
      // Add neighbors to stack
      stack.push(
        { x: x + 1, y },
        { x: x - 1, y },
        { x, y: y + 1 },
        { x, y: y - 1 }
      );
    }
    
    return {
      x: minX,
      y: minY,
      width: maxX - minX + 1,
      height: maxY - minY + 1
    };
  }

  /**
   * Calculate face confidence based on symmetry and edge patterns
   */
  calculateFaceConfidence(imageData, region, width, height) {
    let confidence = 0.5; // Base confidence
    
    // Check for symmetry (faces are roughly symmetric)
    const symmetry = this.calculateSymmetry(imageData, region, width, height);
    confidence += symmetry * 0.3;
    
    // Check for eye-like patterns (darker regions in upper part)
    const eyePattern = this.detectEyePattern(imageData, region, width, height);
    confidence += eyePattern * 0.2;
    
    return Math.min(1.0, confidence);
  }

  /**
   * Calculate symmetry of the region
   */
  calculateSymmetry(imageData, region, width, height) {
    let symmetry = 0;
    const centerX = region.x + region.width / 2;
    const samplePoints = Math.min(10, region.width / 2);
    
    for (let i = 0; i < samplePoints; i++) {
      const offset = Math.floor(i * region.width / (samplePoints * 2));
      const leftX = centerX - offset;
      const rightX = centerX + offset;
      
      if (leftX >= 0 && rightX < width) {
        const leftIdx = region.y * width + leftX;
        const rightIdx = region.y * width + rightX;
        const diff = Math.abs(imageData[leftIdx] - imageData[rightIdx]);
        symmetry += 1 - (diff / 255); // Normalize to 0-1
      }
    }
    
    return samplePoints > 0 ? symmetry / samplePoints : 0;
  }

  /**
   * Detect eye-like patterns in upper region
   */
  detectEyePattern(imageData, region, width, height) {
    const eyeRegionHeight = Math.floor(region.height * 0.4); // Upper 40% of face
    const eyeRegionY = region.y;
    let darkRegions = 0;
    
    for (let y = eyeRegionY; y < eyeRegionY + eyeRegionHeight; y++) {
      for (let x = region.x; x < region.x + region.width; x++) {
        const idx = y * width + x;
        if (imageData[idx] < 100) { // Dark regions
          darkRegions++;
        }
      }
    }
    
    const totalPixels = eyeRegionHeight * region.width;
    return totalPixels > 0 ? darkRegions / totalPixels : 0;
  }

  /**
   * Calculate Eye Aspect Ratio (EAR) for blink detection
   */
  calculateEAR(eyeLandmarks) {
    if (!eyeLandmarks || eyeLandmarks.length < 6) return 1.0;

    // Calculate vertical eye landmarks
    const vertical1 = Math.sqrt(
      Math.pow(eyeLandmarks[1].x - eyeLandmarks[5].x, 2) + 
      Math.pow(eyeLandmarks[1].y - eyeLandmarks[5].y, 2)
    );
    const vertical2 = Math.sqrt(
      Math.pow(eyeLandmarks[2].x - eyeLandmarks[4].x, 2) + 
      Math.pow(eyeLandmarks[2].y - eyeLandmarks[4].y, 2)
    );

    // Calculate horizontal eye landmark
    const horizontal = Math.sqrt(
      Math.pow(eyeLandmarks[0].x - eyeLandmarks[3].x, 2) + 
      Math.pow(eyeLandmarks[0].y - eyeLandmarks[3].y, 2)
    );

    // EAR formula
    const ear = (vertical1 + vertical2) / (2.0 * horizontal);
    return ear;
  }

  /**
   * Detect blinks in a sequence of frames
   */
  async detectBlinks(frameSequence) {
    const earValues = [];
    let blinkCount = 0;
    let consecutiveLowEAR = 0;

    for (const frame of frameSequence) {
      try {
        const detections = await this.detectFaces(frame);
        
        if (detections.length === 0) {
          earValues.push(1.0); // Default EAR if no face detected
          continue;
        }

        // Get the face with highest confidence
        const bestFace = detections.reduce((best, current) => 
          current.score > best.score ? current : best
        );

        // Simplified EAR calculation based on face region analysis
        const ear = this.calculateSimplifiedEAR(bestFace);
        earValues.push(ear);

        // Detect blink (low EAR followed by high EAR)
        if (ear < this.blinkThreshold) {
          consecutiveLowEAR++;
        } else if (consecutiveLowEAR > 0) {
          // End of potential blink
          if (consecutiveLowEAR >= 2) { // Minimum frames for a blink
            blinkCount++;
          }
          consecutiveLowEAR = 0;
        }

      } catch (error) {
        console.warn('Error processing frame for blink detection:', error.message);
        earValues.push(1.0);
      }
    }

    return {
      blinkCount,
      earValues,
      hasBlink: blinkCount > 0,
      confidence: Math.min(1.0, blinkCount / 2.0)
    };
  }

  /**
   * Simplified EAR calculation for face detection
   */
  calculateSimplifiedEAR(faceDetection) {
    try {
      // Use bounding box dimensions as a proxy for eye state
      const { width, height } = faceDetection.boundingBox;
      const aspectRatio = width / height;
      
      // Simple heuristic: faces with certain aspect ratios might indicate different states
      const ear = Math.min(1.0, Math.max(0.0, aspectRatio * 0.5));
      
      return ear;
    } catch (error) {
      return 1.0;
    }
  }

  /**
   * Detect head movement in a sequence of frames
   */
  async detectHeadMovement(frameSequence) {
    const facePositions = [];
    let totalMovement = 0;

    for (const frame of frameSequence) {
      try {
        const detections = await this.detectFaces(frame);
        
        if (detections.length > 0) {
          const face = detections[0]; // Take first face
          facePositions.push({
            x: face.boundingBox.xCenter,
            y: face.boundingBox.yCenter,
            width: face.boundingBox.width,
            height: face.boundingBox.height
          });
        } else {
          facePositions.push(null);
        }

      } catch (error) {
        console.warn('Error processing frame for movement detection:', error.message);
        facePositions.push(null);
      }
    }

    // Calculate movement between consecutive frames
    for (let i = 1; i < facePositions.length; i++) {
      const prev = facePositions[i - 1];
      const curr = facePositions[i];

      if (prev && curr) {
        const movement = Math.sqrt(
          Math.pow(curr.x - prev.x, 2) + Math.pow(curr.y - prev.y, 2)
        );
        totalMovement += movement;
      }
    }

    const avgMovement = totalMovement / Math.max(1, facePositions.length - 1);
    const hasMovement = avgMovement > this.movementThreshold;

    return {
      hasMovement,
      totalMovement,
      avgMovement,
      confidence: Math.min(1.0, avgMovement / (this.movementThreshold * 2))
    };
  }

  /**
   * Detect texture changes (anti-spoofing) using Sharp
   */
  async detectTextureChanges(frameSequence) {
    const textureScores = [];

    for (const frame of frameSequence) {
      try {
        const buffer = this.base64ToImageData(frame);
        const { data } = await sharp(buffer).grayscale().raw().toBuffer({ resolveWithObject: true });
        
        // Calculate texture variation using pixel differences
        let textureVariation = 0;
        const width = data.info.width;
        const height = data.info.height;

        // Calculate local texture variation
        for (let y = 1; y < height - 1; y++) {
          for (let x = 1; x < width - 1; x++) {
            const idx = y * width + x;
            const center = data[idx];
            const neighbors = [
              data[idx - width], data[idx + width],
              data[idx - 1], data[idx + 1]
            ];
            
            const localVariation = neighbors.reduce((sum, neighbor) => 
              sum + Math.abs(center - neighbor), 0
            );
            textureVariation += localVariation;
          }
        }
        
        const normalizedVariation = textureVariation / ((width - 2) * (height - 2));
        textureScores.push(normalizedVariation);

      } catch (error) {
        console.warn('Error processing frame for texture detection:', error.message);
        textureScores.push(0);
      }
    }

    // Calculate texture variation across frames
    const avgTexture = textureScores.reduce((sum, score) => sum + score, 0) / textureScores.length;
    const textureVariation = textureScores.reduce((sum, score) => sum + Math.pow(score - avgTexture, 2), 0) / textureScores.length;
    
    // High texture variation indicates real face, low variation might indicate spoof
    const isRealTexture = textureVariation > 100;

    return {
      isRealTexture,
      avgTexture,
      textureVariation,
      confidence: Math.min(1.0, textureVariation / 200)
    };
  }

  /**
   * Comprehensive liveness detection
   */
  async detectLiveness(frameSequence, options = {}) {
    const {
      requireBlink = true,
      requireMovement = true,
      requireTexture = true,
      minConfidence = 0.6
    } = options;

    if (!frameSequence || frameSequence.length < 3) {
      return {
        isLive: false,
        confidence: 0,
        reason: 'Insufficient frames for liveness detection',
        details: {}
      };
    }

    try {
      const results = {
        blink: null,
        movement: null,
        texture: null
      };

      // Detect blinks
      if (requireBlink) {
        results.blink = await this.detectBlinks(frameSequence);
      }

      // Detect head movement
      if (requireMovement) {
        results.movement = await this.detectHeadMovement(frameSequence);
      }

      // Detect texture changes
      if (requireTexture) {
        results.texture = await this.detectTextureChanges(frameSequence);
      }

      // Calculate overall confidence
      let totalConfidence = 0;
      let confidenceCount = 0;
      let passedChecks = 0;

      if (results.blink) {
        totalConfidence += results.blink.confidence;
        confidenceCount++;
        if (results.blink.hasBlink) passedChecks++;
      }

      if (results.movement) {
        totalConfidence += results.movement.confidence;
        confidenceCount++;
        if (results.movement.hasMovement) passedChecks++;
      }

      if (results.texture) {
        totalConfidence += results.texture.confidence;
        confidenceCount++;
        if (results.texture.isRealTexture) passedChecks++;
      }

      const overallConfidence = confidenceCount > 0 ? totalConfidence / confidenceCount : 0;
      const isLive = overallConfidence >= minConfidence && passedChecks >= 2;

      // Determine reason
      let reason = 'Liveness check passed';
      if (!isLive) {
        const failedChecks = [];
        if (requireBlink && results.blink && !results.blink.hasBlink) failedChecks.push('no blink');
        if (requireMovement && results.movement && !results.movement.hasMovement) failedChecks.push('no movement');
        if (requireTexture && results.texture && !results.texture.isRealTexture) failedChecks.push('suspicious texture');
        reason = `Liveness check failed: ${failedChecks.join(', ')}`;
      }

      return {
        isLive,
        confidence: overallConfidence,
        reason,
        details: results,
        passedChecks,
        totalChecks: confidenceCount
      };

    } catch (error) {
      console.error('Liveness detection error:', error);
      return {
        isLive: false,
        confidence: 0,
        reason: `Liveness detection failed: ${error.message}`,
        details: {}
      };
    }
  }

  /**
   * Quick liveness check for single frame
   */
  async quickLivenessCheck(frameData) {
    try {
      const detections = await this.detectFaces(frameData);

      if (detections.length === 0) {
        return {
          isLive: false,
          confidence: 0,
          reason: 'No face detected'
        };
      }

      // Basic texture analysis using Sharp
      const buffer = this.base64ToImageData(frameData);
      const { data } = await sharp(buffer).grayscale().raw().toBuffer({ resolveWithObject: true });
      
      // Calculate texture variance
      const mean = data.reduce((sum, pixel) => sum + pixel, 0) / data.length;
      const variance = data.reduce((sum, pixel) => sum + Math.pow(pixel - mean, 2), 0) / data.length;
      
      // Simple heuristic: real faces have more texture variation
      const isLive = variance > 50;
      const confidence = Math.min(1.0, variance / 100);

      return {
        isLive,
        confidence,
        reason: isLive ? 'Texture analysis passed' : 'Texture analysis failed',
        textureVariance: variance
      };

    } catch (error) {
      return {
        isLive: false,
        confidence: 0,
        reason: `Quick check failed: ${error.message}`
      };
    }
  }

  /**
   * Get configuration
   */
  getConfig() {
    return {
      isInitialized: this.isInitialized,
      faceDetectionThreshold: this.faceDetectionThreshold,
      minFaceSize: this.minFaceSize,
      maxFaceSize: this.maxFaceSize,
      blinkThreshold: this.blinkThreshold,
      movementThreshold: this.movementThreshold,
      sequenceLength: this.sequenceLength,
      frameInterval: this.frameInterval
    };
  }
}

module.exports = new LivenessDetectionService();