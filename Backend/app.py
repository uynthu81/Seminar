from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from routers import predict
import uvicorn
import os

app = FastAPI(
    title="AI Content Detector API",
    description="API for detecting AI-generated content",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # React app URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(predict.router, prefix="/api", tags=["prediction"])

@app.get("/")
def read_root():
    return {
        "message": "AI Content Detector API",
        "version": "1.0.0",
        "endpoints": ["/api/predict/text", "/api/predict/file"]
    }

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
