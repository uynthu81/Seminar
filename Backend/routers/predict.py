from fastapi import APIRouter, UploadFile, File, HTTPException
from pydantic import BaseModel
from services.predictor import AIDetector
import tempfile
import os

# 🔑 BẮT BUỘC PHẢI CÓ
router = APIRouter()

# Load detector (1 lần khi server start)
detector = AIDetector(model_dir="model")


class TextRequest(BaseModel):
    text: str


@router.post("/predict/text")
async def predict_text(request: TextRequest):
    if not request.text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty")

    if not detector.is_ready():
        raise HTTPException(
            status_code=503,
            detail="Model not ready"
        )

    return {
        "success": True,
        **detector.predict(request.text)
    }


@router.post("/predict/file")
async def predict_file(file: UploadFile = File(...)):
    allowed_extensions = [".txt", ".pdf", ".docx"]
    ext = os.path.splitext(file.filename)[1].lower()

    if ext not in allowed_extensions:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type: {ext}"
        )

    with tempfile.NamedTemporaryFile(delete=False, suffix=ext) as tmp:
        content = await file.read()
        tmp.write(content)
        tmp_path = tmp.name

    try:
        text = ""

        if ext == ".txt":
            with open(tmp_path, "r", encoding="utf-8") as f:
                text = f.read()

        elif ext == ".pdf":
            import PyPDF2
            with open(tmp_path, "rb") as f:
                reader = PyPDF2.PdfReader(f)
                text = "".join(p.extract_text() or "" for p in reader.pages)

        elif ext == ".docx":
            from docx import Document
            doc = Document(tmp_path)
            text = "\n".join(p.text for p in doc.paragraphs)

        if not text.strip():
            raise HTTPException(status_code=400, detail="File is empty")

        if not detector.is_ready():
            raise HTTPException(
                status_code=503,
                detail="Model not ready"
            )

        result = detector.predict(text)

        return {
            "success": True,
            "filename": file.filename,
            "preview": text[:300],
            **result
        }

    finally:
        os.unlink(tmp_path)
