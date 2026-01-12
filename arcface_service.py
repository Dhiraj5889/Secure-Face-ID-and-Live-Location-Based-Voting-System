#!/usr/bin/env python3
"""
Simple ArcFace Service for Testing
This is a minimal implementation for testing the voting system.
In production, you would use a proper ArcFace model.
"""

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import numpy as np
import base64
import cv2
from io import BytesIO
from PIL import Image
import uvicorn
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="ArcFace Service",
    description="Simple face recognition service for voting system",
    version="1.0.0"
)

class FaceRequest(BaseModel):
    image: str
    return_embedding: bool = True
    normalize: bool = True

class FaceResponse(BaseModel):
    embedding: list
    confidence: float
    quality: str

@app.get("/health")
async def health():
    """Health check endpoint"""
    return {"status": "ok", "version": "1.0.0", "service": "arcface"}

@app.post("/extract", response_model=FaceResponse)
async def extract_face(request: FaceRequest):
    """
    Extract face embedding from image
    This is a simplified implementation for testing purposes.
    """
    try:
        logger.info("Processing face extraction request")
        
        # Decode base64 image
        if ',' in request.image:
            image_data = base64.b64decode(request.image.split(',')[1])
        else:
            image_data = base64.b64decode(request.image)
        
        # Convert to PIL Image
        image = Image.open(BytesIO(image_data))
        
        # Convert to OpenCV format
        image_cv = cv2.cvtColor(np.array(image), cv2.COLOR_RGB2BGR)
        
        # Simple face detection (using Haar cascade)
        face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
        gray = cv2.cvtColor(image_cv, cv2.COLOR_BGR2GRAY)
        faces = face_cascade.detectMultiScale(gray, 1.1, 4)
        
        if len(faces) == 0:
            raise HTTPException(status_code=400, detail="No face detected in image")
        
        # Generate a deterministic embedding based on face region
        # In a real implementation, you would use ArcFace model here
        face_region = faces[0]  # Use first detected face
        x, y, w, h = face_region
        
        # Extract face region and create a deterministic embedding
        face_img = gray[y:y+h, x:x+w]
        face_img_resized = cv2.resize(face_img, (112, 112))  # Standard face size
        
        # Create a deterministic embedding based on face features
        # This is a simplified approach - real ArcFace would use deep learning
        face_flat = face_img_resized.flatten()
        
        # Generate 512-dimensional embedding
        embedding = np.zeros(512, dtype=np.float32)
        
        # Use face features to create a deterministic embedding
        for i in range(min(512, len(face_flat))):
            embedding[i] = face_flat[i] / 255.0  # Normalize to 0-1
        
        # Fill remaining dimensions with face statistics
        if len(face_flat) < 512:
            face_mean = np.mean(face_flat)
            face_std = np.std(face_flat)
            for i in range(len(face_flat), 512):
                embedding[i] = (face_mean + face_std * np.sin(i)) / 255.0
        
        # Normalize if requested
        if request.normalize:
            norm = np.linalg.norm(embedding)
            if norm > 0:
                embedding = embedding / norm
        
        # Calculate confidence based on face detection quality
        confidence = min(0.95, 0.7 + (len(faces) * 0.1))
        
        # Determine quality based on face size and image dimensions
        face_area = w * h
        total_area = image_cv.shape[0] * image_cv.shape[1]
        face_ratio = face_area / total_area
        
        if face_ratio > 0.1:
            quality = "high"
        elif face_ratio > 0.05:
            quality = "medium"
        else:
            quality = "low"
        
        logger.info(f"Face extraction successful: confidence={confidence:.2f}, quality={quality}")
        
        return FaceResponse(
            embedding=embedding.tolist(),
            confidence=confidence,
            quality=quality
        )
        
    except Exception as e:
        logger.error(f"Face extraction failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Face extraction failed: {str(e)}")

@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "ArcFace Service is running",
        "version": "1.0.0",
        "endpoints": {
            "health": "/health",
            "extract": "/extract"
        }
    }

if __name__ == "__main__":
    print("🚀 Starting ArcFace Service...")
    print("📍 Service will be available at: http://localhost:8000")
    print("📖 API documentation: http://localhost:8000/docs")
    print("🔍 Health check: http://localhost:8000/health")
    print("\n⚠️  This is a simplified implementation for testing purposes.")
    print("   For production use, implement proper ArcFace model integration.\n")
    
    uvicorn.run(
        app, 
        host="0.0.0.0", 
        port=8000,
        log_level="info"
    )
