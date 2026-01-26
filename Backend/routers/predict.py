from fastapi import APIRouter, UploadFile, File, HTTPException
from pydantic import BaseModel
from services.predictor import AIDetector
import tempfile
import os

router = APIRouter()
#.
# Initialize detector
detector = AIDetector()

class TextRequest(BaseModel):
    text: str

@router.post("/predict/text")
async def predict_text(request: TextRequest):
    """
    Predict if text is AI-generated
    """
    try:
        if not request.text.strip():
            raise HTTPException(status_code=400, detail="Text cannot be empty")
        
        result = detector.predict(request.text)
        return {
            "success": True,
            "ai_score": result["ai_score"],
            "human_score": result["human_score"],
            "prediction": result["prediction"],
            "confidence": result["confidence"]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/predict/file")
async def predict_file(file: UploadFile = File(...)):
    """
    Predict if file content is AI-generated
    Supports: .txt, .pdf, .docx
    """
    try:
        # Check file type
        allowed_extensions = ['.txt', '.pdf', '.docx']
        file_extension = os.path.splitext(file.filename)[1].lower()
        
        if file_extension not in allowed_extensions:
            raise HTTPException(
                status_code=400, 
                detail=f"File type not supported. Allowed: {allowed_extensions}"
            )
        
        # Save uploaded file temporarily
        with tempfile.NamedTemporaryFile(delete=False, suffix=file_extension) as tmp_file:
            content = await file.read()
            tmp_file.write(content)
            tmp_path = tmp_file.name
        
        try:
            # Extract text based on file type
            text = ""
            if file_extension == '.txt':
                with open(tmp_path, 'r', encoding='utf-8') as f:
                    text = f.read()
            elif file_extension == '.pdf':
                import PyPDF2
                with open(tmp_path, 'rb') as f:
                    pdf_reader = PyPDF2.PdfReader(f)
                    for page in pdf_reader.pages:
                        text += page.extract_text()
            elif file_extension == '.docx':
                from docx import Document
                doc = Document(tmp_path)
                text = '\n'.join([para.text for para in doc.paragraphs])
            
            # Clean up temp file
            os.unlink(tmp_path)
            
            if not text.strip():
                raise HTTPException(status_code=400, detail="File appears to be empty")
            
            # Predict
            result = detector.predict(text)
            
            return {
                "success": True,
                "filename": file.filename,
                "text_preview": text[:500] + "..." if len(text) > 500 else text,
                "ai_score": result["ai_score"],
                "human_score": result["human_score"],
                "prediction": result["prediction"],
                "confidence": result["confidence"]
            }
            
        except Exception as e:
            if os.path.exists(tmp_path):
                os.unlink(tmp_path)
            raise HTTPException(status_code=500, detail=f"Error processing file: {str(e)}")
            
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))