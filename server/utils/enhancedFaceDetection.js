const sharp = require('sharp');

// Enhanced Face Detection using Sharp and basic computer vision techniques
// This replaces OpenCV with a Node.js compatible solution
class EnhancedFaceDetection {
  constructor() {
    this.isInitialized = true; // Always initialized since we use Sharp
    this.faceDetectionThreshold = 0.5;
    this.minFaceSize = 100;
    this.maxFaceSize = 800;
  }

  /**
   * Convert base64 to image data
   */
  base64ToImageData(base64Data) {
    const buffer = Buffer.from(base64Data.replace(/^data:image\/[a-zA-Z]+;base64,/, ''), 'base64');
    return buffer;
  }

  /**
   * Convert image data to base64
   */
  imageDataToBase64(imageData, format = 'jpeg') {
    return `data:image/${format};base64,${imageData.toString('base64')}`;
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
   * Extract the best face from image
   */
  async extractBestFace(base64Image) {
    try {
      const detections = await this.detectFaces(base64Image);

      if (detections.length === 0) {
        throw new Error('No faces detected');
      }

      // Select the face with highest confidence
      const bestFace = detections.reduce((best, current) => 
        current.score > best.score ? current : best
      );

      // Extract face region using bounding box
      const faceRegion = await this.cropFaceRegion(base64Image, bestFace.boundingBox);
      
      // Apply preprocessing
      const processedFace = await this.preprocessFaceImage(faceRegion);

      return processedFace;

    } catch (error) {
      throw new Error(`Face extraction failed: ${error.message}`);
    }
  }

  /**
   * Crop face region from image using bounding box
   */
  async cropFaceRegion(base64Image, boundingBox) {
    try {
      const buffer = this.base64ToImageData(base64Image);
      const image = sharp(buffer);
      const { width, height } = await image.metadata();

      // Convert bounding box to pixel coordinates
      const x = Math.max(0, Math.floor(boundingBox.xCenter * width - (boundingBox.width * width) / 2));
      const y = Math.max(0, Math.floor(boundingBox.yCenter * height - (boundingBox.height * height) / 2));
      const cropWidth = Math.min(width - x, Math.floor(boundingBox.width * width));
      const cropHeight = Math.min(height - y, Math.floor(boundingBox.height * height));

      // Add padding
      const padding = 0.2;
      const padX = Math.floor(cropWidth * padding);
      const padY = Math.floor(cropHeight * padding);

      const finalX = Math.max(0, x - padX);
      const finalY = Math.max(0, y - padY);
      const finalWidth = Math.min(width - finalX, cropWidth + 2 * padX);
      const finalHeight = Math.min(height - finalY, cropHeight + 2 * padY);

      const croppedBuffer = await image
        .extract({ 
          left: finalX, 
          top: finalY, 
          width: finalWidth, 
          height: finalHeight 
        })
        .jpeg({ quality: 95 })
        .toBuffer();

      return this.imageDataToBase64(croppedBuffer);

    } catch (error) {
      throw new Error(`Face cropping failed: ${error.message}`);
    }
  }

  /**
   * Preprocess face image using Sharp
   */
  async preprocessFaceImage(base64Image, options = {}) {
    const {
      targetSize = 224,
      applyHistogramEqualization = true,
      applyGammaCorrection = true,
      applySharpening = true,
      applyNoiseReduction = true
    } = options;

    try {
      const buffer = this.base64ToImageData(base64Image);
      let sharpImage = sharp(buffer);

      // Resize to target size
      sharpImage = sharpImage.resize(targetSize, targetSize, {
        fit: 'cover',
        position: 'center',
        kernel: sharp.kernel.lanczos3
      });

      // Apply histogram equalization
      if (applyHistogramEqualization) {
        sharpImage = sharpImage.normalize();
      }

      // Apply gamma correction
      if (applyGammaCorrection) {
        sharpImage = sharpImage.gamma(1.2);
      }

      // Apply sharpening
      if (applySharpening) {
        sharpImage = sharpImage.sharpen({
          sigma: 1.0,
          flat: 1.0,
          jagged: 2.0
        });
      }

      // Apply noise reduction
      if (applyNoiseReduction) {
        sharpImage = sharpImage.blur(0.5);
      }

      // Convert to grayscale for consistency
      sharpImage = sharpImage.grayscale();

      // Final normalization
      sharpImage = sharpImage.normalize();

      const processedBuffer = await sharpImage
        .jpeg({ quality: 95, progressive: true })
        .toBuffer();

      return this.imageDataToBase64(processedBuffer);

    } catch (error) {
      throw new Error(`Face preprocessing failed: ${error.message}`);
    }
  }

  /**
   * Calculate image quality metrics using Sharp
   */
  async calculateImageQuality(base64Image) {
    try {
      const buffer = this.base64ToImageData(base64Image);
      const image = sharp(buffer);
      const { data, info } = await image.grayscale().raw().toBuffer({ resolveWithObject: true });

      // Calculate brightness
      const brightness = data.reduce((sum, pixel) => sum + pixel, 0) / data.length;

      // Calculate contrast (standard deviation)
      const variance = data.reduce((sum, pixel) => sum + Math.pow(pixel - brightness, 2), 0) / data.length;
      const contrast = Math.sqrt(variance);

      // Calculate sharpness using Laplacian variance
      const sharpness = await this.calculateSharpness(buffer);

      // Calculate resolution score
      const resolutionScore = Math.min(100, (info.width * info.height) / 1000);

      // Overall quality score
      const qualityScore = (
        (Math.min(100, brightness / 2) * 0.2) +
        (Math.min(100, contrast) * 0.2) +
        (Math.min(100, sharpness / 10) * 0.3) +
        (resolutionScore * 0.3)
      );

      return {
        brightness,
        contrast,
        sharpness,
        resolution: { width: info.width, height: info.height },
        qualityScore,
        meetsRequirements: brightness > 50 && brightness < 200 && contrast > 30 && sharpness > 100
      };

    } catch (error) {
      throw new Error(`Quality calculation failed: ${error.message}`);
    }
  }

  /**
   * Calculate image sharpness using Laplacian variance
   */
  async calculateSharpness(buffer) {
    try {
      const image = sharp(buffer);
      const { data, info } = await image.grayscale().raw().toBuffer({ resolveWithObject: true });

      let laplacianSum = 0;
      const width = info.width;
      const height = info.height;

      // Apply Laplacian kernel
      for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
          const idx = y * width + x;
          const laplacian = Math.abs(
            data[idx - width] + data[idx + width] + 
            data[idx - 1] + data[idx + 1] - 4 * data[idx]
          );
          laplacianSum += laplacian;
        }
      }

      return laplacianSum / ((width - 2) * (height - 2));

    } catch (error) {
      return 0;
    }
  }

  /**
   * Liveness detection using face detection consistency
   */
  async detectLiveness(imageSequence) {
    if (!Array.isArray(imageSequence) || imageSequence.length < 3) {
      return { isLive: false, confidence: 0, reason: 'Insufficient frames' };
    }

    try {
      const detectionResults = [];
      
      for (const frame of imageSequence) {
        try {
          const detections = await this.detectFaces(frame);
          detectionResults.push({
            frameDetected: detections.length > 0,
            detectionCount: detections.length,
            maxConfidence: detections.length > 0 ? Math.max(...detections.map(d => d.score)) : 0
          });
        } catch (error) {
          detectionResults.push({
            frameDetected: false,
            detectionCount: 0,
            maxConfidence: 0
          });
        }
      }

      // Analyze detection consistency
      const detectedFrames = detectionResults.filter(r => r.frameDetected).length;
      const avgConfidence = detectionResults.reduce((sum, r) => sum + r.maxConfidence, 0) / detectionResults.length;
      
      // Check for face presence variation (indicates movement/liveness)
      const confidenceVariation = this.calculateConfidenceVariation(detectionResults.map(r => r.maxConfidence));
      
      // Simple liveness heuristics
      const facePresenceRatio = detectedFrames / imageSequence.length;
      const hasMovement = confidenceVariation > 0.1; // Confidence variation indicates movement
      const hasConsistentFace = facePresenceRatio > 0.7; // Most frames should have faces
      
      const isLive = hasConsistentFace && hasMovement && avgConfidence > 0.5;
      const confidence = Math.min(1.0, (facePresenceRatio + confidenceVariation + avgConfidence) / 3);

      return {
        isLive,
        confidence,
        facePresenceRatio,
        avgConfidence,
        confidenceVariation,
        reason: isLive ? 'Liveness detected' : 'No liveness detected'
      };

    } catch (error) {
      return { isLive: false, confidence: 0, reason: `Detection error: ${error.message}` };
    }
  }

  /**
   * Calculate confidence variation across frames
   */
  calculateConfidenceVariation(confidences) {
    if (confidences.length < 2) return 0;
    
    const mean = confidences.reduce((sum, c) => sum + c, 0) / confidences.length;
    const variance = confidences.reduce((sum, c) => sum + Math.pow(c - mean, 2), 0) / confidences.length;
    
    return Math.sqrt(variance);
  }

  /**
   * Batch process multiple images
   */
  async batchProcessImages(imageDataArray, options = {}) {
    const results = [];
    
    for (let i = 0; i < imageDataArray.length; i++) {
      try {
        const result = await this.extractBestFace(imageDataArray[i]);
        results.push({
          index: i,
          success: true,
          processedImage: result
        });
      } catch (error) {
        results.push({
          index: i,
          success: false,
          error: error.message
        });
      }
    }
    
    return results;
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
      supportedFormats: ['jpeg', 'png', 'webp'],
      maxImageSize: 10 * 1024 * 1024, // 10MB
      targetSizes: [112, 224, 512]
    };
  }
}

module.exports = new EnhancedFaceDetection();