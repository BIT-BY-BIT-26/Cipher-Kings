import argparse
from pathlib import Path

import numpy as np
import pandas as pd
import torch
from datasets import Dataset
from peft import LoraConfig, TaskType, get_peft_model
from sklearn.metrics import accuracy_score, f1_score
from sklearn.model_selection import train_test_split
from transformers import (
    AutoModelForSequenceClassification,
    AutoTokenizer,
    BitsAndBytesConfig,
    EarlyStoppingCallback,
    Trainer,
    TrainingArguments,
)


class WeightedTrainer(Trainer):
    def __init__(self, class_weights=None, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.class_weights = class_weights

    def compute_loss(self, model, inputs, return_outputs=False, **kwargs):
        labels = inputs.pop("labels")
        outputs = model(**inputs)
        logits = outputs.logits

        if self.class_weights is not None:
            weights = self.class_weights.to(logits.device)
            loss_fn = torch.nn.CrossEntropyLoss(weight=weights)
        else:
            loss_fn = torch.nn.CrossEntropyLoss()

        loss = loss_fn(logits, labels)
        return (loss, outputs) if return_outputs else loss


def parse_args():
    parser = argparse.ArgumentParser(description="Train medical symptom-to-disease classifier")
    parser.add_argument("--train-cap", type=int, default=40000, help="Max train rows after split")
    parser.add_argument("--eval-cap", type=int, default=6000, help="Max eval rows after split")
    parser.add_argument("--epochs", type=int, default=5, help="Max training epochs")
    parser.add_argument("--batch-size", type=int, default=8, help="Per-device train batch size")
    parser.add_argument("--grad-accum", type=int, default=2, help="Gradient accumulation steps")
    parser.add_argument("--lr", type=float, default=1.5e-4, help="Learning rate")
    parser.add_argument("--patience", type=int, default=2, help="Early stopping patience")
    return parser.parse_args()


def compute_metrics(eval_pred):
    logits, labels = eval_pred
    preds = np.argmax(logits, axis=-1)
    return {
        "accuracy": accuracy_score(labels, preds),
        "macro_f1": f1_score(labels, preds, average="macro"),
    }


def main():
    args = parse_args()

    root_dir = Path(__file__).resolve().parents[1]
    data_path = root_dir / "data" / "symptoms_to_disease.csv"
    checkpoints_dir = root_dir / "src" / "models" / "checkpoints"
    final_model_dir = root_dir / "src" / "models" / "final_medical_model"

    df = pd.read_csv(data_path)

    text_col = "symptom_text" if "symptom_text" in df.columns else "text"
    label_col = "diseases" if "diseases" in df.columns else ("disease" if "disease" in df.columns else "label")

    labels = sorted(df[label_col].unique())
    label2id = {label: idx for idx, label in enumerate(labels)}
    df["label_id"] = df[label_col].map(label2id)

    train_df, test_df = train_test_split(
        df, test_size=0.15, stratify=df["label_id"], random_state=42
    )

    train_df = train_df.sample(frac=1.0, random_state=42).head(min(len(train_df), args.train_cap))
    test_df = test_df.sample(frac=1.0, random_state=42).head(min(len(test_df), args.eval_cap))

    print(f"Train rows: {len(train_df)} | Eval rows: {len(test_df)} | Classes: {len(labels)}")

    train_ds = Dataset.from_pandas(train_df)
    test_ds = Dataset.from_pandas(test_df)

    train_ds = train_ds.remove_columns(
        [col for col in train_ds.column_names if col not in [text_col, "label_id"]]
    )
    test_ds = test_ds.remove_columns(
        [col for col in test_ds.column_names if col not in [text_col, "label_id"]]
    )

    train_ds = train_ds.rename_column("label_id", "labels")
    test_ds = test_ds.rename_column("label_id", "labels")

    model_id = "microsoft/BiomedNLP-PubMedBERT-base-uncased-abstract-fulltext"
    tokenizer = AutoTokenizer.from_pretrained(model_id)

    def tokenize(batch):
        return tokenizer(batch[text_col], truncation=True, padding="max_length", max_length=128)

    train_ds = train_ds.map(tokenize, batched=True, remove_columns=[text_col])
    test_ds = test_ds.map(tokenize, batched=True, remove_columns=[text_col])

    class_counts = train_df["label_id"].value_counts().sort_index()
    class_weights = 1.0 / torch.tensor(class_counts.values, dtype=torch.float32)
    class_weights = class_weights / class_weights.sum() * len(class_weights)

    bnb_config = BitsAndBytesConfig(
        load_in_4bit=True,
        bnb_4bit_quant_type="nf4",
        bnb_4bit_compute_dtype=torch.float16,
        bnb_4bit_use_double_quant=True,
    )

    model = AutoModelForSequenceClassification.from_pretrained(
        model_id,
        num_labels=len(labels),
        quantization_config=bnb_config,
        device_map="auto",
    )

    peft_config = LoraConfig(
        task_type=TaskType.SEQ_CLS,
        r=16,
        lora_alpha=32,
        lora_dropout=0.1,
        target_modules=["query", "value", "key"],
        modules_to_save=["classifier"],
    )
    model = get_peft_model(model, peft_config)

    for _, param in model.named_parameters():
        if param.requires_grad:
            param.data = param.data.to(torch.float32)

    training_args = TrainingArguments(
        output_dir=str(checkpoints_dir),
        learning_rate=args.lr,
        per_device_train_batch_size=args.batch_size,
        per_device_eval_batch_size=16,
        gradient_accumulation_steps=args.grad_accum,
        num_train_epochs=args.epochs,
        weight_decay=0.01,
        warmup_ratio=0.06,
        evaluation_strategy="epoch",
        save_strategy="epoch",
        load_best_model_at_end=True,
        metric_for_best_model="macro_f1",
        greater_is_better=True,
        fp16=True,
        optim="paged_adamw_8bit",
        logging_steps=50,
        save_total_limit=2,
        remove_unused_columns=False,
        report_to="none",
    )

    trainer = WeightedTrainer(
        model=model,
        args=training_args,
        train_dataset=train_ds,
        eval_dataset=test_ds,
        tokenizer=tokenizer,
        compute_metrics=compute_metrics,
        class_weights=class_weights,
        callbacks=[EarlyStoppingCallback(early_stopping_patience=args.patience)],
    )

    trainer.train()
    eval_results = trainer.evaluate()

    final_model_dir.mkdir(parents=True, exist_ok=True)
    model.save_pretrained(str(final_model_dir))

    accuracy_pct = eval_results.get("eval_accuracy", 0.0) * 100
    macro_f1_pct = eval_results.get("eval_macro_f1", 0.0) * 100
    print(f"Validation Accuracy: {accuracy_pct:.2f}%")
    print(f"Validation Macro-F1: {macro_f1_pct:.2f}%")
    print(f"Saved adapters: {final_model_dir}")


if __name__ == "__main__":
    main()
