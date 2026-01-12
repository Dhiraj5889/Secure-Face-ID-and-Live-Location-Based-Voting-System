const axios = require('axios');

class OptimizedArcFaceClient {
  constructor() {
    this.baseURL = process.env.ARCFACE_SERVICE_URL || 'http://localhost:8000';
    this.timeout = 10000;
    this.retryAttempts = 3;
    this.retryDelay = 1000;
    
    // Optimized thresholds for different scenarios
    this.thresholds = {
      high_quality: 0.35,    // High quality images, good lighting
      medium_quality: 0.38,  // Medium quality, normal conditions
      low_quality: 0.42,     // Low quality, poor lighting
      strict: 0.45,          // Very strict matching
      lenient: 0.32          // More lenient matching
    };
    
    this.defaultThreshold = 0.38; // Optimized for real-world performance
  }

  /**
   * Get face embedding from ArcFace service with retry logic
   */
  async getEmbeddingFromService(faceData, options = {}) {
    const { retries = this.retryAttempts, timeout = this.timeout } = options;
    
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        const response = await axios.post(`${this.baseURL}/extract`, {
          image: faceData,
          return_embedding: true,
          normalize: true
        }, {
          timeout,
          headers: {
            'Content-Type': 'application/json'
          }
        });

        if (response.data && response.data.embedding) {
          return {
            embedding: response.data.embedding,
            confidence: response.data.confidence || 1.0,
            quality: response.data.quality || 'unknown'
          };
        } else {
          throw new Error('Invalid response format from ArcFace service');
        }

      } catch (error) {
        console.warn(`ArcFace service attempt ${attempt} failed:`, error.message);
        
        if (attempt === retries) {
          throw new Error(`ArcFace service unavailable after ${retries} attempts: ${error.message}`);
        }
        
        // Exponential backoff
        await this.delay(this.retryDelay * Math.pow(2, attempt - 1));
      }
    }
  }

  /**
   * Calculate cosine similarity between two embeddings
   */
  cosineSimilarity(embedding1, embedding2) {
    if (!embedding1 || !embedding2) {
      throw new Error('Both embeddings must be provided');
    }

    if (embedding1.length !== embedding2.length) {
      throw new Error('Embeddings must have the same dimension');
    }

    let dotProduct = 0;
    let norm1 = 0;
    let norm2 = 0;

    for (let i = 0; i < embedding1.length; i++) {
      dotProduct += embedding1[i] * embedding2[i];
      norm1 += embedding1[i] * embedding1[i];
      norm2 += embedding2[i] * embedding2[i];
    }

    norm1 = Math.sqrt(norm1);
    norm2 = Math.sqrt(norm2);

    if (norm1 === 0 || norm2 === 0) {
      return 0;
    }

    return dotProduct / (norm1 * norm2);
  }

  /**
   * Calculate Euclidean distance between embeddings
   */
  euclideanDistance(embedding1, embedding2) {
    if (!embedding1 || !embedding2) {
      throw new Error('Both embeddings must be provided');
    }

    if (embedding1.length !== embedding2.length) {
      throw new Error('Embeddings must have the same dimension');
    }

    let sum = 0;
    for (let i = 0; i < embedding1.length; i++) {
      const diff = embedding1[i] - embedding2[i];
      sum += diff * diff;
    }

    return Math.sqrt(sum);
  }

  /**
   * Calculate dynamic threshold based on image quality and conditions
   */
  calculateDynamicThreshold(qualityScore, lightingCondition = 'normal', ageDifference = 0) {
    let baseThreshold = this.defaultThreshold;

    // Adjust based on image quality
    if (qualityScore >= 80) {
      baseThreshold = this.thresholds.high_quality;
    } else if (qualityScore >= 60) {
      baseThreshold = this.thresholds.medium_quality;
    } else {
      baseThreshold = this.thresholds.low_quality;
    }

    // Adjust based on lighting conditions
    switch (lightingCondition) {
      case 'bright':
        baseThreshold += 0.02;
        break;
      case 'dark':
        baseThreshold += 0.05;
        break;
      case 'backlit':
        baseThreshold += 0.03;
        break;
      case 'normal':
      default:
        // No adjustment
        break;
    }

    // Adjust based on potential age difference (years)
    if (ageDifference > 2) {
      baseThreshold += Math.min(0.03, ageDifference * 0.01);
    }

    // Ensure threshold stays within reasonable bounds
    return Math.max(0.25, Math.min(0.5, baseThreshold));
  }

  /**
   * Enhanced face matching with multiple similarity metrics
   */
  async matchFaces(embedding1, embedding2, options = {}) {
    const {
      qualityScore = 70,
      lightingCondition = 'normal',
      ageDifference = 0,
      useMultipleMetrics = true
    } = options;

    try {
      // Calculate cosine similarity
      const cosineSim = this.cosineSimilarity(embedding1, embedding2);
      
      // Calculate dynamic threshold
      const dynamicThreshold = this.calculateDynamicThreshold(qualityScore, lightingCondition, ageDifference);
      
      // Basic match result
      const isMatch = cosineSim >= dynamicThreshold;
      let confidence = Math.min(100, cosineSim * 100);

      let result = {
        isMatch,
        confidence,
        cosineSimilarity: cosineSim,
        threshold: dynamicThreshold,
        qualityScore,
        lightingCondition,
        ageDifference
      };

      // Use multiple metrics for higher accuracy
      if (useMultipleMetrics) {
        const euclideanDist = this.euclideanDistance(embedding1, embedding2);
        
        // Normalize Euclidean distance to 0-1 scale (assuming max distance of 2.0)
        const normalizedEuclidean = Math.max(0, 1 - (euclideanDist / 2.0));
        
        // Combine metrics with weighted average
        const combinedScore = (cosineSim * 0.7) + (normalizedEuclidean * 0.3);
        
        result.euclideanDistance = euclideanDist;
        result.normalizedEuclidean = normalizedEuclidean;
        result.combinedScore = combinedScore;
        result.confidence = Math.min(100, combinedScore * 100);
        result.isMatch = combinedScore >= dynamicThreshold;
      }

      return result;

    } catch (error) {
      console.error('Face matching error:', error);
      return {
        isMatch: false,
        confidence: 0,
        error: error.message
      };
    }
  }

  /**
   * Batch process multiple face comparisons
   */
  async batchMatchFaces(embeddings, referenceEmbedding, options = {}) {
    const results = [];
    
    for (let i = 0; i < embeddings.length; i++) {
      try {
        const result = await this.matchFaces(embeddings[i], referenceEmbedding, options);
        results.push({
          index: i,
          ...result
        });
      } catch (error) {
        results.push({
          index: i,
          isMatch: false,
          confidence: 0,
          error: error.message
        });
      }
    }
    
    return results;
  }

  /**
   * Find best match from a list of candidates
   */
  async findBestMatch(candidateEmbedding, referenceEmbeddings, options = {}) {
    let bestMatch = {
      index: -1,
      confidence: 0,
      similarity: 0
    };

    for (let i = 0; i < referenceEmbeddings.length; i++) {
      try {
        const result = await this.matchFaces(candidateEmbedding, referenceEmbeddings[i], options);
        
        if (result.confidence > bestMatch.confidence) {
          bestMatch = {
            index: i,
            confidence: result.confidence,
            similarity: result.cosineSimilarity,
            ...result
          };
        }
      } catch (error) {
        console.warn(`Error matching candidate ${i}:`, error.message);
      }
    }

    return bestMatch;
  }

  /**
   * Validate embedding quality
   */
  validateEmbedding(embedding) {
    if (!Array.isArray(embedding)) {
      return { valid: false, reason: 'Embedding must be an array' };
    }

    if (embedding.length !== 512) {
      return { valid: false, reason: 'Embedding must have 512 dimensions' };
    }

    // Check for NaN or infinite values
    for (let i = 0; i < embedding.length; i++) {
      if (!isFinite(embedding[i])) {
        return { valid: false, reason: 'Embedding contains invalid values' };
      }
    }

    // Check if embedding is normalized (magnitude should be close to 1)
    const magnitude = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
    if (Math.abs(magnitude - 1.0) > 0.1) {
      return { valid: false, reason: 'Embedding is not properly normalized' };
    }

    return { valid: true, magnitude };
  }

  /**
   * Normalize embedding to unit vector
   */
  normalizeEmbedding(embedding) {
    const magnitude = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
    if (magnitude === 0) {
      throw new Error('Cannot normalize zero vector');
    }
    return embedding.map(val => val / magnitude);
  }

  /**
   * Utility function for delay
   */
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Health check for ArcFace service
   */
  async healthCheck() {
    try {
      const response = await axios.get(`${this.baseURL}/health`, {
        timeout: 5000
      });
      return {
        healthy: true,
        status: response.data.status || 'ok',
        version: response.data.version || 'unknown'
      };
    } catch (error) {
      return {
        healthy: false,
        error: error.message
      };
    }
  }
}

// Export singleton instance
const arcfaceClient = new OptimizedArcFaceClient();

// Export individual functions for backward compatibility
module.exports = {
  getEmbeddingFromService: (faceData, options) => arcfaceClient.getEmbeddingFromService(faceData, options),
  cosineSimilarity: (embedding1, embedding2) => arcfaceClient.cosineSimilarity(embedding1, embedding2),
  euclideanDistance: (embedding1, embedding2) => arcfaceClient.euclideanDistance(embedding1, embedding2),
  calculateDynamicThreshold: (qualityScore, lightingCondition, ageDifference) => 
    arcfaceClient.calculateDynamicThreshold(qualityScore, lightingCondition, ageDifference),
  matchFaces: (embedding1, embedding2, options) => arcfaceClient.matchFaces(embedding1, embedding2, options),
  batchMatchFaces: (embeddings, referenceEmbedding, options) => 
    arcfaceClient.batchMatchFaces(embeddings, referenceEmbedding, options),
  findBestMatch: (candidateEmbedding, referenceEmbeddings, options) => 
    arcfaceClient.findBestMatch(candidateEmbedding, referenceEmbeddings, options),
  validateEmbedding: (embedding) => arcfaceClient.validateEmbedding(embedding),
  normalizeEmbedding: (embedding) => arcfaceClient.normalizeEmbedding(embedding),
  healthCheck: () => arcfaceClient.healthCheck(),
  arcfaceClient
};
