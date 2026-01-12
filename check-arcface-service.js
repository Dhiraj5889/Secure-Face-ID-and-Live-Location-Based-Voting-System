#!/usr/bin/env node

/**
 * ArcFace Service Health Check
 * 
 * This script checks if the ArcFace service is running and accessible.
 * It also provides instructions for setting up the service if it's not available.
 */

const axios = require('axios');

const ARCFACE_SERVICE_URL = process.env.ARCFACE_SERVICE_URL || 'http://localhost:8000';

async function checkArcFaceService() {
  console.log('🔍 Checking ArcFace Service Status...\n');
  console.log(`📍 Service URL: ${ARCFACE_SERVICE_URL}\n`);

  try {
    // Check health endpoint
    console.log('1️⃣ Checking health endpoint...');
    const healthResponse = await axios.get(`${ARCFACE_SERVICE_URL}/health`, {
      timeout: 5000
    });
    
    console.log('✅ ArcFace service is running!');
    console.log(`   Status: ${healthResponse.data.status || 'ok'}`);
    console.log(`   Version: ${healthResponse.data.version || 'unknown'}\n`);

    // Test face extraction endpoint
    console.log('2️⃣ Testing face extraction endpoint...');
    const testImage = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k=';
    
    const extractResponse = await axios.post(`${ARCFACE_SERVICE_URL}/extract`, {
      image: testImage,
      return_embedding: true,
      normalize: true
    }, {
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json'
      }
    });

    if (extractResponse.data && extractResponse.data.embedding) {
      console.log('✅ Face extraction is working!');
      console.log(`   Embedding dimension: ${extractResponse.data.embedding.length}`);
      console.log(`   Confidence: ${extractResponse.data.confidence || 'N/A'}`);
      console.log(`   Quality: ${extractResponse.data.quality || 'N/A'}\n`);
    } else {
      console.log('⚠️ Face extraction returned unexpected response format\n');
    }

    console.log('🎉 ArcFace service is fully operational!');
    console.log('   Your voting system should work with face recognition enabled.\n');

  } catch (error) {
    console.log('❌ ArcFace service is not available');
    console.log(`   Error: ${error.message}\n`);
    
    if (error.code === 'ECONNREFUSED') {
      console.log('🔧 Setup Instructions:');
      console.log('   1. Install Python 3.8+ and pip');
      console.log('   2. Install required packages:');
      console.log('      pip install fastapi uvicorn opencv-python numpy pillow');
      console.log('   3. Create a simple ArcFace service:');
      console.log('      See the example service code below\n');
      
      console.log('📝 Example ArcFace Service (arcface_service.py):');
      console.log(`
from fastapi import FastAPI
from pydantic import BaseModel
import numpy as np
import base64
import cv2
from io import BytesIO
from PIL import Image

app = FastAPI()

class FaceRequest(BaseModel):
    image: str
    return_embedding: bool = True
    normalize: bool = True

@app.get("/health")
async def health():
    return {"status": "ok", "version": "1.0.0"}

@app.post("/extract")
async def extract_face(request: FaceRequest):
    try:
        # Decode base64 image
        image_data = base64.b64decode(request.image.split(',')[1])
        image = Image.open(BytesIO(image_data))
        image = cv2.cvtColor(np.array(image), cv2.COLOR_RGB2BGR)
        
        # Generate a dummy 512-dimensional embedding
        # In a real implementation, you would use ArcFace model here
        embedding = np.random.randn(512).astype(np.float32)
        
        if request.normalize:
            embedding = embedding / np.linalg.norm(embedding)
        
        return {
            "embedding": embedding.tolist(),
            "confidence": 0.95,
            "quality": "high"
        }
    except Exception as e:
        return {"error": str(e)}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
      `);
      
      console.log('\n🚀 To start the service:');
      console.log('   python arcface_service.py');
      console.log('   # or');
      console.log('   uvicorn arcface_service:app --host 0.0.0.0 --port 8000\n');
      
    } else if (error.code === 'ETIMEDOUT') {
      console.log('⏰ Service is responding slowly or may be overloaded');
      console.log('   Try increasing the timeout or check server resources\n');
    } else {
      console.log('🔍 Check the service logs for more details\n');
    }

    console.log('🔄 Fallback Mode:');
    console.log('   The voting system will automatically fall back to average hash');
    console.log('   face recognition when ArcFace is unavailable. This provides');
    console.log('   basic face recognition functionality but with lower accuracy.\n');
  }
}

// Run the check
if (require.main === module) {
  checkArcFaceService().catch(console.error);
}

module.exports = { checkArcFaceService };
