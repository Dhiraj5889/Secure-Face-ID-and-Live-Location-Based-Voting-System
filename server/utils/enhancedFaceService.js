const sharp = require('sharp');
const { getEmbeddingFromService, cosineSimilarity } = require('./arcfaceClient');
const enhancedFaceDetection = require('./enhancedFaceDetection');

class EnhancedFaceService {
  constructor() {
    this.FACE_MODE = (process.env.FACE_MODE || 'arcface').toLowerCase();
    this.ARC_DEFAULT_THRESHOLD = Number(process.env.ARC_SIM_THRESHOLD || 0.38); // Optimized threshold
    this.QUALITY_THRESHOLD = {
      minSharpness: 100,
      minBrightness: 50,
      maxBrightness: 200,
      minContrast: 30
    };
    this.LIVENESS_REQUIRED = process.env.LIVENESS_DETECTION === 'true';
  }

  /**
   * Convert base64 data URL to Buffer
   */
  toBufferFromBase64(dataUrlOrBase64) {
    if (!dataUrlOrBase64) throw new Error('No face data provided');
    const cleaned = String(dataUrlOrBase64).replace(/^data:image\/[a-zA-Z]+;base64,/, '');
    return Buffer.from(cleaned, 'base64');
  }

  /**
   * Apply advanced preprocessing pipeline
   */
  async preprocessFaceImage(base64Data, options = {}) {
    const {
      applyHistogramEqualization = true,
      applyCLAHE = true,
      applyGaussianBlur = true,
      targetSize = 224,
      qualityCheck = true
    } = options;

    try {
      // Step 1: Face detection and alignment
      const processedImage = await enhancedFaceDetection.extractBestFace(base64Data);
      
      // Step 2: Convert to buffer for Sharp processing
      const buffer = this.toBufferFromBase64(processedImage);
      
      // Step 3: Apply additional preprocessing with Sharp
      let sharpImage = sharp(buffer);

      // Resize to target size
      sharpImage = sharpImage.resize(targetSize, targetSize, {
        fit: 'cover',
        position: 'center'
      });

      // Apply histogram equalization if requested
      if (applyHistogramEqualization) {
        sharpImage = sharpImage.normalize();
      }

      // Apply gamma correction for better lighting
      sharpImage = sharpImage.gamma(1.2);

      // Apply slight sharpening
      sharpImage = sharpImage.sharpen();

      // Convert to grayscale for better consistency
      sharpImage = sharpImage.grayscale();

      // Get processed buffer
      const processedBuffer = await sharpImage.jpeg({ quality: 95 }).toBuffer();
      
      // Convert back to base64
      const processedBase64 = `data:image/jpeg;base64,${processedBuffer.toString('base64')}`;

      // Step 4: Quality assessment
      if (qualityCheck) {
        const quality = await this.assessImageQuality(processedBase64);
        if (!quality.meetsRequirements) {
          throw new Error(`Image quality insufficient: ${quality.reasons.join(', ')}`);
        }
      }

      return processedBase64;

    } catch (error) {
      console.error('Face preprocessing error:', error);
      throw new Error(`Face preprocessing failed: ${error.message}`);
    }
  }

  /**
   * Assess image quality using multiple metrics
   */
  async assessImageQuality(base64Data) {
    try {
      const buffer = this.toBufferFromBase64(base64Data);
      const image = sharp(buffer);
      const { data, info } = await image.grayscale().raw().toBuffer({ resolveWithObject: true });
      
      // Calculate brightness (mean pixel value)
      const brightness = data.reduce((sum, pixel) => sum + pixel, 0) / data.length;
      
      // Calculate contrast (standard deviation)
      const variance = data.reduce((sum, pixel) => sum + Math.pow(pixel - brightness, 2), 0) / data.length;
      const contrast = Math.sqrt(variance);
      
      // Calculate sharpness using Laplacian variance
      const sharpness = await this.calculateSharpness(buffer);
      
      const reasons = [];
      if (brightness < this.QUALITY_THRESHOLD.minBrightness) {
        reasons.push('too dark');
      }
      if (brightness > this.QUALITY_THRESHOLD.maxBrightness) {
        reasons.push('too bright');
      }
      if (contrast < this.QUALITY_THRESHOLD.minContrast) {
        reasons.push('low contrast');
      }
      if (sharpness < this.QUALITY_THRESHOLD.minSharpness) {
        reasons.push('blurry');
      }

      return {
        brightness,
        contrast,
        sharpness,
        meetsRequirements: reasons.length === 0,
        reasons,
        score: Math.min(100, (brightness / 2 + contrast + sharpness / 10) / 3)
      };

    } catch (error) {
      console.error('Quality assessment error:', error);
      return {
        brightness: 0,
        contrast: 0,
        sharpness: 0,
        meetsRequirements: false,
        reasons: ['assessment failed'],
        score: 0
      };
    }
  }

  /**
   * Calculate image sharpness using Laplacian variance
   */
  async calculateSharpness(buffer) {
    try {
      const image = sharp(buffer);
      const { data } = await image.grayscale().raw().toBuffer({ resolveWithObject: true });
      
      let laplacianSum = 0;
      const width = image.width;
      const height = image.height;
      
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
   * Generate face template with enhanced preprocessing
   */
  async generateFaceTemplateHash(faceData, options = {}) {
    try {
      // Apply preprocessing pipeline
      const processedFace = await this.preprocessFaceImage(faceData, options);
      
      if (this.FACE_MODE === 'arcface') {
        const { embedding } = await getEmbeddingFromService(processedFace);
        return {
          template: JSON.stringify(embedding),
          quality: await this.assessImageQuality(processedFace),
          processed: true
        };
      } else {
        // Fallback to aHash with preprocessing
        const buffer = this.toBufferFromBase64(processedFace);
        const hash = await this.computeAverageHash(buffer);
        return {
          template: hash,
          quality: await this.assessImageQuality(processedFace),
          processed: true
        };
      }
    } catch (error) {
      console.error('Template generation error:', error);
      throw new Error(`Face template generation failed: ${error.message}`);
    }
  }

  /**
   * Compute average hash (fallback method)
   */
  async computeAverageHash(buffer) {
    const { data } = await sharp(buffer).grayscale().resize(8, 8, { fit: 'fill' }).raw().toBuffer({ resolveWithObject: true });
    let sum = 0;
    for (let i = 0; i < data.length; i += 1) sum += data[i];
    const avg = sum / data.length;
    let bits = '';
    for (let i = 0; i < data.length; i += 1) bits += data[i] > avg ? '1' : '0';
    
    let hex = '';
    for (let i = 0; i < 64; i += 4) {
      const nibble = bits.slice(i, i + 4);
      hex += parseInt(nibble, 2).toString(16);
    }
    return hex;
  }

  /**
   * Calculate Hamming distance for aHash comparison
   */
  hammingDistance(hexA, hexB) {
    if (!hexA || !hexB || hexA.length !== hexB.length) return Infinity;
    let dist = 0;
    for (let i = 0; i < hexA.length; i += 1) {
      const a = parseInt(hexA[i], 16);
      const b = parseInt(hexB[i], 16);
      dist += ((a ^ b).toString(2).match(/1/g) || []).length;
    }
    return dist;
  }

  /**
   * Enhanced face verification with quality checks and liveness detection
   */
  async verifyFace(faceData, storedHash, options = {}) {
    const {
      toleranceBits = 20,
      requireLiveness = this.LIVENESS_REQUIRED,
      imageSequence = null,
      qualityThreshold = 0.7
    } = options;

    try {
      if (!storedHash) {
        console.log('❌ No stored face template found');
        return { verified: false, confidence: 0, reason: 'No stored template' };
      }

      // Step 1: Liveness detection (if required and sequence provided)
      if (requireLiveness && imageSequence) {
        const livenessResult = await enhancedFaceDetection.detectLiveness(imageSequence);
        if (!livenessResult.isLive) {
          return {
            verified: false,
            confidence: 0,
            reason: `Liveness check failed: ${livenessResult.reason}`
          };
        }
      }

      // Step 2: Generate template with preprocessing
      const templateResult = await this.generateFaceTemplateHash(faceData);
      
      // Step 3: Quality check
      if (templateResult.quality.score < qualityThreshold * 100) {
        return {
          verified: false,
          confidence: 0,
          reason: `Image quality too low: ${templateResult.quality.reasons.join(', ')}`
        };
      }

      // Step 4: Template comparison
      let similarity = 0;
      let confidence = 0;

      if (this.FACE_MODE === 'arcface') {
        let stored;
        try {
          stored = Array.isArray(storedHash) ? storedHash : JSON.parse(storedHash);
        } catch (e) {
          console.log('❌ Failed to parse stored face template:', e.message);
          return { verified: false, confidence: 0, reason: 'Invalid stored template' };
        }

        const { embedding } = await getEmbeddingFromService(faceData);
        similarity = cosineSimilarity(embedding, stored);
        
        // Dynamic threshold based on image quality
        const dynamicThreshold = this.calculateDynamicThreshold(templateResult.quality.score);
        const verified = similarity >= dynamicThreshold;
        
        confidence = Math.min(100, similarity * 100);
        
        console.log(`🎯 ArcFace similarity: ${similarity.toFixed(3)}, threshold: ${dynamicThreshold.toFixed(3)}, quality: ${templateResult.quality.score.toFixed(1)}`);
        
        return {
          verified,
          confidence,
          similarity,
          threshold: dynamicThreshold,
          quality: templateResult.quality,
          reason: verified ? 'Face verified' : 'Face not matched'
        };
      } else {
        // aHash fallback
        const current = templateResult.template;
        const dist = this.hammingDistance(current, storedHash);
        const verified = dist <= toleranceBits;
        confidence = Math.max(0, 100 - (dist / toleranceBits) * 100);
        
        console.log(`🎯 Hamming distance: ${dist}, tolerance: ${toleranceBits}`);
        
        return {
          verified,
          confidence,
          distance: dist,
          tolerance: toleranceBits,
          quality: templateResult.quality,
          reason: verified ? 'Face verified' : 'Face not matched'
        };
      }

    } catch (error) {
      console.error('Face verification error:', error);
      return {
        verified: false,
        confidence: 0,
        reason: `Verification failed: ${error.message}`
      };
    }
  }

  /**
   * Calculate dynamic threshold based on image quality
   */
  calculateDynamicThreshold(qualityScore) {
    // Base threshold
    let threshold = this.ARC_DEFAULT_THRESHOLD;
    
    // Adjust based on quality
    if (qualityScore < 50) {
      threshold += 0.05; // Lower quality = higher threshold
    } else if (qualityScore > 80) {
      threshold -= 0.03; // Higher quality = lower threshold
    }
    
    // Ensure threshold stays within reasonable bounds
    return Math.max(0.25, Math.min(0.5, threshold));
  }

  /**
   * Batch process multiple face images for training/validation
   */
  async batchProcessFaces(faceDataArray, options = {}) {
    const results = [];
    
    for (const faceData of faceDataArray) {
      try {
        const result = await this.generateFaceTemplateHash(faceData, options);
        results.push({
          success: true,
          template: result.template,
          quality: result.quality
        });
      } catch (error) {
        results.push({
          success: false,
          error: error.message
        });
      }
    }
    
    return results;
  }

  /**
   * Validate face template quality before storage
   */
  async validateTemplateForStorage(template, quality) {
    const minQualityScore = 60; // Minimum quality score for storage
    
    if (quality.score < minQualityScore) {
      throw new Error(`Template quality too low for storage: ${quality.score.toFixed(1)} < ${minQualityScore}`);
    }
    
    if (quality.reasons.length > 0) {
      console.warn(`Template stored with quality issues: ${quality.reasons.join(', ')}`);
    }
    
    return true;
  }
}

module.exports = new EnhancedFaceService();
