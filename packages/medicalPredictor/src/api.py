from pathlib import Path
from typing import Dict

import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from src.predict import get_prediction, load_predictor

BASE_MODEL_ID = "microsoft/BiomedNLP-PubMedBERT-base-uncased-abstract-fulltext"
PROJECT_ROOT = Path(__file__).resolve().parents[1]
ADAPTER_PATH = PROJECT_ROOT / "src" / "models" / "final_medical_model"
DATA_PATH = PROJECT_ROOT / "data" / "symptoms_to_disease.csv"

df = pd.read_csv(DATA_PATH)
label_col = "diseases" if "diseases" in df.columns else ("disease" if "disease" in df.columns else "label")
LABELS = sorted(df[label_col].unique())

model, tokenizer = load_predictor(BASE_MODEL_ID, ADAPTER_PATH, len(LABELS))

app = FastAPI(title="Medical Symptom Predictor API", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class PredictRequest(BaseModel):
    symptoms: str = Field(..., min_length=10, description="Symptom description from the user")


class PredictResponse(BaseModel):
    predictions: Dict[str, float]


@app.get("/health")
def health() -> Dict[str, str]:
    return {"status": "ok"}


@app.post("/predict", response_model=PredictResponse)
def predict(payload: PredictRequest) -> PredictResponse:
    text = payload.symptoms.strip()
    if len(text) < 10:
        raise HTTPException(status_code=400, detail="Please provide at least 10 characters of symptoms.")

    preds = get_prediction(text, model, tokenizer, LABELS)
    return PredictResponse(predictions=preds)
