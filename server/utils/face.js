const sharp = require('sharp');
const { getEmbeddingFromService, cosineSimilarity } = require('./optimizedArcfaceClient');
const enhancedFaceService = require('./enhancedFaceService');
const facePreprocessingPipeline = require('./facePreprocessingPipeline');

const FACE_MODE = (process.env.FACE_MODE || 'arcface').toLowerCase(); // Default to ArcFace
const ARC_DEFAULT_THRESHOLD = Number(process.env.ARC_SIM_THRESHOLD || 0.38); // Optimized threshold

class FaceService {
  constructor() {
    this.useEnhancedPipeline = process.env.USE_ENHANCED_FACE_PIPELINE === 'true';
  }

  // Convert base64 data URL to Buffer
  toBufferFromBase64(dataUrlOrBase64) {
    if (!dataUrlOrBase64) throw new Error('No face data');
    const cleaned = String(dataUrlOrBase64).replace(/^data:image\/[a-zA-Z]+;base64,/, '');
    return Buffer.from(cleaned, 'base64');
  }

  async computeAverageHash(buffer) {
    // aHash: resize to 8x8 grayscale, compute mean, then bits
    const { data } = await sharp(buffer).grayscale().resize(8, 8, { fit: 'fill' }).raw().toBuffer({ resolveWithObject: true });
    let sum = 0;
    for (let i = 0; i < data.length; i += 1) sum += data[i];
    const avg = sum / data.length;
    let bits = '';
    for (let i = 0; i < data.length; i += 1) bits += data[i] > avg ? '1' : '0';
    // Convert 64 bits to hex (16 hex chars)
    let hex = '';
    for (let i = 0; i < 64; i += 4) {
      const nibble = bits.slice(i, i + 4);
      hex += parseInt(nibble, 2).toString(16);
    }
    return hex;
  }

  async generateFaceTemplateHash(faceData, options = {}) {
    if (this.useEnhancedPipeline) {
      // Use enhanced preprocessing pipeline
      return await enhancedFaceService.generateFaceTemplateHash(faceData, options);
    }

    // Legacy processing
    if (FACE_MODE === 'arcface') {
      try {
        const { embedding } = await getEmbeddingFromService(faceData);
        return JSON.stringify(embedding);
      } catch (error) {
        console.warn('⚠️ ArcFace service unavailable, falling back to average hash:', error.message);
        // Fallback to average hash when ArcFace is unavailable
        const buf = this.toBufferFromBase64(faceData);
        return this.computeAverageHash(buf);
      }
    }
    const buf = this.toBufferFromBase64(faceData);
    return this.computeAverageHash(buf);
  }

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

  async verifyFace(faceData, storedHash, options = {}) {
    const { toleranceBits = 20, imageSequence = null, enableLiveness = false } = options;

    if (this.useEnhancedPipeline) {
      // Use enhanced verification with preprocessing and liveness detection
      return await enhancedFaceService.verifyFace(faceData, storedHash, {
        toleranceBits,
        requireLiveness: enableLiveness,
        imageSequence,
        qualityThreshold: 0.7
      });
    }

    // Legacy verification
    if (!storedHash) {
      console.log('❌ No stored face template found');
      return false;
    }
    
    if (FACE_MODE === 'arcface') {
      let stored;
      try { 
        stored = Array.isArray(storedHash) ? storedHash : JSON.parse(storedHash); 
      } catch (e) { 
        console.log('❌ Failed to parse stored face template:', e.message);
        return false; 
      }
      
      try {
        const { embedding } = await getEmbeddingFromService(faceData);
        const sim = cosineSimilarity(embedding, stored);
        console.log('🎯 ArcFace similarity:', sim, 'threshold:', ARC_DEFAULT_THRESHOLD);
        return sim >= ARC_DEFAULT_THRESHOLD;
      } catch (error) {
        console.warn('⚠️ ArcFace service unavailable during verification, falling back to average hash:', error.message);
        // Fallback to average hash verification
        const current = await this.computeAverageHash(this.toBufferFromBase64(faceData));
        const dist = this.hammingDistance(current, storedHash);
        console.log('🎯 Average hash distance:', dist, 'tolerance:', toleranceBits);
        return dist <= toleranceBits;
      }
    }
    
    const current = await this.generateFaceTemplateHash(faceData);
    const dist = this.hammingDistance(current, storedHash);
    console.log('🎯 Hamming distance:', dist, 'tolerance:', toleranceBits);
    return dist <= toleranceBits;
  }

  /**
   * Enhanced face processing with full pipeline
   */
  async processFaceWithPipeline(faceData, options = {}) {
    if (!this.useEnhancedPipeline) {
      throw new Error('Enhanced pipeline not enabled. Set USE_ENHANCED_FACE_PIPELINE=true');
    }

    return await facePreprocessingPipeline.processFaceImage(faceData, options);
  }

  /**
   * Batch process multiple face images
   */
  async batchProcessFaces(faceDataArray, options = {}) {
    if (this.useEnhancedPipeline) {
      return await enhancedFaceService.batchProcessFaces(faceDataArray, options);
    }

    // Legacy batch processing
    const results = [];
    for (const faceData of faceDataArray) {
      try {
        const template = await this.generateFaceTemplateHash(faceData);
        results.push({ success: true, template });
      } catch (error) {
        results.push({ success: false, error: error.message });
      }
    }
    return results;
  }

  /**
   * Get service configuration
   */
  getConfig() {
    return {
      faceMode: FACE_MODE,
      defaultThreshold: ARC_DEFAULT_THRESHOLD,
      useEnhancedPipeline: this.useEnhancedPipeline,
      availableModes: ['arcface', 'ahash']
    };
  }
}

module.exports = new FaceService();
