import torch
from pathlib import Path
from transformers import AutoTokenizer, AutoModelForSequenceClassification
from peft import PeftModel


def load_predictor(base_model_id, adapter_path, num_labels):
    adapter_dir = Path(adapter_path).resolve()
    adapter_cfg = adapter_dir / "adapter_config.json"
    if not adapter_cfg.exists():
        raise FileNotFoundError(
            f"Missing LoRA adapter at {adapter_dir}. "
            "Train first with: python src/train.py"
        )

    device = "cuda" if torch.cuda.is_available() else "cpu"
    dtype = torch.float16 if device == "cuda" else torch.float32

    tokenizer = AutoTokenizer.from_pretrained(base_model_id)
    base_model = AutoModelForSequenceClassification.from_pretrained(
        base_model_id, num_labels=num_labels, torch_dtype=dtype
    )

    model = PeftModel.from_pretrained(base_model, str(adapter_dir))
    model = model.merge_and_unload()
    model.eval().to(device)
    return model, tokenizer


def get_prediction(text, model, tokenizer, labels_list):
    device = next(model.parameters()).device
    inputs = tokenizer(text, return_tensors="pt", truncation=True, padding=True, max_length=128).to(device)
    with torch.no_grad():
        logits = model(**inputs).logits
        probs = torch.nn.functional.softmax(logits, dim=-1)

    top_probs, top_ids = torch.topk(probs, 3)
    return {labels_list[idx.item()]: float(conf) for conf, idx in zip(top_probs[0], top_ids[0])}
