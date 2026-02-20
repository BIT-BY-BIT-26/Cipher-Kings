import os

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from app.parser import extract_pdf_text, ocr_available, parse_lab_entries
from app.summarizer import generate_summary

app = FastAPI(title="Medical Lab Report Analyzer API")

raw_origins = os.getenv("CORS_ORIGINS", "*")
origins = [o.strip() for o in raw_origins.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health() -> dict:
    return {"status": "ok"}


@app.post("/debug/extract-text")
async def debug_extract_text(file: UploadFile = File(...)) -> dict:
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Please upload a PDF file.")

    raw_bytes = await file.read()
    text = extract_pdf_text(raw_bytes)
    lines = [" ".join(line.split()) for line in text.splitlines() if line.strip()]

    return {
        "file_name": file.filename,
        "characters": len(text),
        "line_count": len(lines),
        "ocr_available": ocr_available(),
        "preview_lines": lines[:80],
    }


@app.post("/analyze")
async def analyze(file: UploadFile = File(...)) -> dict:
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Please upload a PDF file.")

    raw_bytes = await file.read()
    text = extract_pdf_text(raw_bytes)

    if not text.strip():
        return {
            "file_name": file.filename,
            "results": [],
            "summary": "No text extracted from PDF. This is likely a scanned/image PDF. Install OCR dependencies and Tesseract, then retry.",
            "ocr_available": ocr_available(),
        }

    entries = parse_lab_entries(text)
    summary = generate_summary(entries) if entries else "No recognizable lab rows detected."

    return {
        "file_name": file.filename,
        "results": entries,
        "summary": summary,
        "ocr_available": ocr_available(),
    }
