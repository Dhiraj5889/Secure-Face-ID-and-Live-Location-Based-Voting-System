const sharp = require('sharp');
const enhancedFaceDetection = require('./enhancedFaceDetection');
const livenessDetection = require('./livenessDetection');

class FacePreprocessingPipeline {
  constructor() {
    this.pipelineSteps = [
      'face_detection',
      'face_alignment', 
      'lighting_normalization',
      'noise_reduction',
      'quality_assessment',
      'liveness_check'
    ];
    
    this.qualityThresholds = {
      minSharpness: 100,
      minBrightness: 50,
      maxBrightness: 200,
      minContrast: 30,
      minResolution: 100
    };
  }

  /**
   * Main preprocessing pipeline
   */
  async processFaceImage(base64Data, options = {}) {
    const {
      enableLiveness = false,
      imageSequence = null,
      targetSize = 224,
      qualityCheck = true,
      returnMetadata = true
    } = options;

    const metadata = {
      originalSize: null,
      processedSize: null,
      quality: null,
      liveness: null,
      processingTime: Date.now(),
      steps: []
    };

    try {
      // Step 1: Face Detection and Alignment
      const detectionStart = Date.now();
      const alignedFace = await enhancedFaceDetection.extractBestFace(base64Data);
      metadata.steps.push({
        step: 'face_detection_alignment',
        duration: Date.now() - detectionStart,
        success: true
      });

      // Step 2: Advanced Preprocessing with Sharp
      const preprocessingStart = Date.now();
      const processedFace = await this.applyAdvancedPreprocessing(alignedFace, {
        targetSize,
        applyHistogramEqualization: true,
        applyCLAHE: true,
        applyGaussianBlur: true,
        applyGammaCorrection: true
      });
      metadata.steps.push({
        step: 'advanced_preprocessing',
        duration: Date.now() - preprocessingStart,
        success: true
      });

      // Step 3: Quality Assessment
      let qualityResult = null;
      if (qualityCheck) {
        const qualityStart = Date.now();
        qualityResult = await this.assessComprehensiveQuality(processedFace);
        metadata.quality = qualityResult;
        metadata.steps.push({
          step: 'quality_assessment',
          duration: Date.now() - qualityStart,
          success: true,
          quality: qualityResult
        });

        if (!qualityResult.meetsRequirements) {
          throw new Error(`Quality check failed: ${qualityResult.reasons.join(', ')}`);
        }
      }

      // Step 4: Liveness Detection (if enabled)
      let livenessResult = null;
      if (enableLiveness && imageSequence) {
        const livenessStart = Date.now();
        livenessResult = await livenessDetection.detectLiveness(imageSequence);
        metadata.liveness = livenessResult;
        metadata.steps.push({
          step: 'liveness_detection',
          duration: Date.now() - livenessStart,
          success: true,
          liveness: livenessResult
        });

        if (!livenessResult.isLive) {
          throw new Error(`Liveness check failed: ${livenessResult.reason}`);
        }
      }

      metadata.processingTime = Date.now() - metadata.processingTime;

      const result = {
        processedImage: processedFace,
        success: true,
        metadata: returnMetadata ? metadata : undefined
      };

      return result;

    } catch (error) {
      metadata.steps.push({
        step: 'error',
        duration: Date.now() - metadata.processingTime,
        success: false,
        error: error.message
      });

      throw new Error(`Face preprocessing failed: ${error.message}`);
    }
  }

  /**
   * Apply advanced preprocessing with Sharp
   */
  async applyAdvancedPreprocessing(base64Data, options = {}) {
    const {
      targetSize = 224,
      applyHistogramEqualization = true,
      applyCLAHE = true,
      applyGaussianBlur = true,
      applyGammaCorrection = true,
      applySharpening = true
    } = options;

    try {
      const buffer = this.base64ToBuffer(base64Data);
      let sharpImage = sharp(buffer);

      // Get original dimensions
      const { width, height } = await sharpImage.metadata();

      // Resize to target size with smart cropping
      sharpImage = sharpImage.resize(targetSize, targetSize, {
        fit: 'cover',
        position: 'center',
        kernel: sharp.kernel.lanczos3
      });

      // Apply histogram equalization
      if (applyHistogramEqualization) {
        sharpImage = sharpImage.normalize();
      }

      // Apply gamma correction for better lighting
      if (applyGammaCorrection) {
        sharpImage = sharpImage.gamma(1.2);
      }

      // Apply CLAHE-like contrast enhancement
      if (applyCLAHE) {
        sharpImage = sharpImage.modulate({
          brightness: 1.1,
          saturation: 0.8,
          hue: 0
        });
      }

      // Apply slight sharpening
      if (applySharpening) {
        sharpImage = sharpImage.sharpen({
          sigma: 1.0,
          flat: 1.0,
          jagged: 2.0
        });
      }

      // Apply Gaussian blur for noise reduction
      if (applyGaussianBlur) {
        sharpImage = sharpImage.blur(0.5);
      }

      // Convert to grayscale for consistency
      sharpImage = sharpImage.grayscale();

      // Apply final normalization
      sharpImage = sharpImage.normalize();

      // Get processed buffer
      const processedBuffer = await sharpImage.jpeg({ 
        quality: 95,
        progressive: true,
        mozjpeg: true
      }).toBuffer();

      return this.bufferToBase64(processedBuffer);

    } catch (error) {
      throw new Error(`Advanced preprocessing failed: ${error.message}`);
    }
  }

  /**
   * Comprehensive quality assessment
   */
  async assessComprehensiveQuality(base64Data) {
    try {
      const buffer = this.base64ToBuffer(base64Data);
      const image = sharp(buffer);
      const { data, info } = await image.grayscale().raw().toBuffer({ resolveWithObject: true });

      // Calculate basic metrics
      const brightness = data.reduce((sum, pixel) => sum + pixel, 0) / data.length;
      const variance = data.reduce((sum, pixel) => sum + Math.pow(pixel - brightness, 2), 0) / data.length;
      const contrast = Math.sqrt(variance);

      // Calculate sharpness using Laplacian variance
      const sharpness = await this.calculateAdvancedSharpness(buffer);

      // Calculate resolution score
      const resolutionScore = Math.min(100, (info.width * info.height) / 1000);

      // Calculate histogram distribution
      const histogram = this.calculateHistogram(data);
      const histogramScore = this.assessHistogramQuality(histogram);

      // Calculate edge density
      const edgeDensity = await this.calculateEdgeDensity(buffer);

      // Overall quality score
      const qualityScore = (
        (Math.min(100, brightness / 2) * 0.2) +
        (Math.min(100, contrast) * 0.2) +
        (Math.min(100, sharpness / 10) * 0.3) +
        (resolutionScore * 0.1) +
        (histogramScore * 0.1) +
        (edgeDensity * 0.1)
      );

      // Determine if requirements are met
      const reasons = [];
      if (brightness < this.qualityThresholds.minBrightness) reasons.push('too dark');
      if (brightness > this.qualityThresholds.maxBrightness) reasons.push('too bright');
      if (contrast < this.qualityThresholds.minContrast) reasons.push('low contrast');
      if (sharpness < this.qualityThresholds.minSharpness) reasons.push('blurry');
      if (info.width < this.qualityThresholds.minResolution || info.height < this.qualityThresholds.minResolution) {
        reasons.push('low resolution');
      }

      return {
        brightness,
        contrast,
        sharpness,
        resolution: { width: info.width, height: info.height },
        histogramScore,
        edgeDensity,
        qualityScore,
        meetsRequirements: reasons.length === 0,
        reasons,
        histogram
      };

    } catch (error) {
      console.error('Quality assessment error:', error);
      return {
        brightness: 0,
        contrast: 0,
        sharpness: 0,
        qualityScore: 0,
        meetsRequirements: false,
        reasons: ['assessment failed'],
        error: error.message
      };
    }
  }

  /**
   * Calculate advanced sharpness using multiple methods
   */
  async calculateAdvancedSharpness(buffer) {
    try {
      const image = sharp(buffer);
      const { data, info } = await image.grayscale().raw().toBuffer({ resolveWithObject: true });

      let laplacianSum = 0;
      let sobelSum = 0;
      const width = info.width;
      const height = info.height;

      // Laplacian sharpness
      for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
          const idx = y * width + x;
          const laplacian = Math.abs(
            data[idx - width] + data[idx + width] + 
            data[idx - 1] + data[idx + 1] - 4 * data[idx]
          );
          laplacianSum += laplacian;

          // Sobel sharpness
          const sobelX = Math.abs(
            data[idx - width - 1] + 2 * data[idx - 1] + data[idx + width - 1] -
            data[idx - width + 1] - 2 * data[idx + 1] - data[idx + width + 1]
          );
          const sobelY = Math.abs(
            data[idx - width - 1] + 2 * data[idx - width] + data[idx - width + 1] -
            data[idx + width - 1] - 2 * data[idx + width] - data[idx + width + 1]
          );
          sobelSum += Math.sqrt(sobelX * sobelX + sobelY * sobelY);
        }
      }

      const laplacianSharpness = laplacianSum / ((width - 2) * (height - 2));
      const sobelSharpness = sobelSum / ((width - 2) * (height - 2));

      // Combine both methods
      return (laplacianSharpness + sobelSharpness) / 2;

    } catch (error) {
      return 0;
    }
  }

  /**
   * Calculate image histogram
   */
  calculateHistogram(data) {
    const histogram = new Array(256).fill(0);
    for (const pixel of data) {
      histogram[pixel]++;
    }
    return histogram;
  }

  /**
   * Assess histogram quality
   */
  assessHistogramQuality(histogram) {
    const totalPixels = histogram.reduce((sum, count) => sum + count, 0);
    const normalizedHistogram = histogram.map(count => count / totalPixels);

    // Calculate entropy (measure of information content)
    let entropy = 0;
    for (const prob of normalizedHistogram) {
      if (prob > 0) {
        entropy -= prob * Math.log2(prob);
      }
    }

    // Calculate contrast from histogram
    let mean = 0;
    for (let i = 0; i < 256; i++) {
      mean += i * normalizedHistogram[i];
    }

    let variance = 0;
    for (let i = 0; i < 256; i++) {
      variance += Math.pow(i - mean, 2) * normalizedHistogram[i];
    }

    const contrast = Math.sqrt(variance);

    // Combine entropy and contrast for quality score
    const qualityScore = Math.min(100, (entropy * 20) + (contrast / 2));

    return qualityScore;
  }

  /**
   * Calculate edge density
   */
  async calculateEdgeDensity(buffer) {
    try {
      const image = sharp(buffer);
      const { data, info } = await image.grayscale().raw().toBuffer({ resolveWithObject: true });

      let edgeCount = 0;
      const width = info.width;
      const height = info.height;

      // Simple edge detection using gradient
      for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
          const idx = y * width + x;
          const gradientX = Math.abs(data[idx + 1] - data[idx - 1]);
          const gradientY = Math.abs(data[idx + width] - data[idx - width]);
          const gradient = Math.sqrt(gradientX * gradientX + gradientY * gradientY);
          
          if (gradient > 30) { // Threshold for edge detection
            edgeCount++;
          }
        }
      }

      const totalPixels = (width - 2) * (height - 2);
      return (edgeCount / totalPixels) * 100;

    } catch (error) {
      return 0;
    }
  }

  /**
   * Batch process multiple images
   */
  async batchProcessImages(imageDataArray, options = {}) {
    const results = [];
    
    for (let i = 0; i < imageDataArray.length; i++) {
      try {
        const result = await this.processFaceImage(imageDataArray[i], options);
        results.push({
          index: i,
          success: true,
          ...result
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
   * Utility functions
   */
  base64ToBuffer(base64Data) {
    return Buffer.from(base64Data.replace(/^data:image\/[a-zA-Z]+;base64,/, ''), 'base64');
  }

  bufferToBase64(buffer) {
    return `data:image/jpeg;base64,${buffer.toString('base64')}`;
  }

  /**
   * Get pipeline configuration
   */
  getPipelineConfig() {
    return {
      steps: this.pipelineSteps,
      qualityThresholds: this.qualityThresholds,
      supportedFormats: ['jpeg', 'png', 'webp'],
      maxImageSize: 10 * 1024 * 1024, // 10MB
      targetSizes: [112, 224, 512]
    };
  }

  /**
   * Validate input image
   */
  async validateInputImage(base64Data) {
    try {
      const buffer = this.base64ToBuffer(base64Data);
      const image = sharp(buffer);
      const metadata = await image.metadata();

      const validation = {
        valid: true,
        format: metadata.format,
        width: metadata.width,
        height: metadata.height,
        size: buffer.length,
        errors: []
      };

      // Check format
      if (!['jpeg', 'png', 'webp'].includes(metadata.format)) {
        validation.valid = false;
        validation.errors.push('Unsupported image format');
      }

      // Check size
      if (buffer.length > this.getPipelineConfig().maxImageSize) {
        validation.valid = false;
        validation.errors.push('Image too large');
      }

      // Check dimensions
      if (metadata.width < 50 || metadata.height < 50) {
        validation.valid = false;
        validation.errors.push('Image too small');
      }

      return validation;

    } catch (error) {
      return {
        valid: false,
        errors: [`Invalid image: ${error.message}`]
      };
    }
  }
}

module.exports = new FacePreprocessingPipeline();
