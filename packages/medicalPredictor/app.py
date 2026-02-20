import gradio as gr
import pandas as pd
from pathlib import Path
from src.predict import load_predictor, get_prediction

# Configuration
BASE = "microsoft/BiomedNLP-PubMedBERT-base-uncased-abstract-fulltext"
ADAPTER = Path(__file__).resolve().parent / "src" / "models" / "final_medical_model"
data_path = Path(__file__).resolve().parent / "data" / "symptoms_to_disease.csv"
df = pd.read_csv(data_path)
label_col = 'diseases' if 'diseases' in df.columns else ('disease' if 'disease' in df.columns else 'label')
LABELS = sorted(df[label_col].unique())

print("Loading specialized medical engine...")
model, tokenizer = load_predictor(BASE, ADAPTER, len(LABELS))

def predict(text):
    if not text or len(text.strip()) < 10:
        return "Please provide more details for a higher-confidence diagnosis."
    return get_prediction(text, model, tokenizer, LABELS)

demo = gr.Interface(
    fn=predict,
    inputs=gr.Textbox(lines=4, placeholder="Enter symptoms (e.g., persistent cough, fever)...", label="Patient Narrative"),
    outputs=gr.Label(num_top_classes=3, label="Top 3 Diagnostic Predictions"),
    title="Clinical AI: Symptom-to-Disease Predictor",
    description="Fine-tuned PubMedBERT via QLoRA. This tool provides preliminary screening for educational purposes.",
    theme="soft"
)

if __name__ == "__main__":
    demo.launch(share=True)