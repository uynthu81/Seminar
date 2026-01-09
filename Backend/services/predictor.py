import torch
from transformers import (
    AutoTokenizer,
    AutoConfig,
    AutoModelForSequenceClassification
)
import logging
import os
import traceback

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class AIDetector:
    def __init__(self, model_dir: str = "model"):
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        self.model_dir = model_dir
        self.model = None
        self.tokenizer = None
        self.labels = {0: "human", 1: "AI"}

        logger.info(f"Loading local model from: {model_dir}")
        logger.info(f"Using device: {self.device}")

        try:
            # 1️⃣ TOKENIZER (SentencePiece)
            self.tokenizer = AutoTokenizer.from_pretrained(
                model_dir,
                use_fast=False
            )

            # 2️⃣ CONFIG
            config = AutoConfig.from_pretrained(model_dir)

            # 3️⃣ MODEL ARCH
            self.model = AutoModelForSequenceClassification.from_config(config)

            # 4️⃣ LOAD STATE_DICT
            weight_path = os.path.join(model_dir, "best_model_state.bin")
            if not os.path.exists(weight_path):
                raise FileNotFoundError("best_model_state.bin not found")

            state_dict = torch.load(weight_path, map_location=self.device)
            self.model.load_state_dict(state_dict)

            self.model.to(self.device)
            self.model.eval()

            if config.id2label:
                self.labels = config.id2label

            logger.info("✅ MODEL LOADED SUCCESSFULLY")

        except Exception:
            logger.error("❌ MODEL LOAD FAILED")
            traceback.print_exc()
            # ⚠️ KHÔNG raise → để server sống

    def is_ready(self):
        return self.model is not None and self.tokenizer is not None

    def predict(self, text: str, max_length: int = 512):
        if not self.is_ready():
            raise RuntimeError("Model not loaded")

        inputs = self.tokenizer(
            text,
            truncation=True,
            padding=True,
            max_length=max_length,
            return_tensors="pt"
        )

        inputs = {k: v.to(self.device) for k, v in inputs.items()}

        with torch.no_grad():
            outputs = self.model(**inputs)
            probs = torch.softmax(outputs.logits, dim=-1)

            pred_id = probs.argmax(dim=-1).item()
            confidence = probs[0][pred_id].item()

        if probs.shape[-1] == 2:
            human_score = probs[0][0].item() * 100
            ai_score = probs[0][1].item() * 100
        else:
            ai_score = probs[0][pred_id].item() * 100
            human_score = 100 - ai_score

        return {
            "prediction": self.labels.get(pred_id, str(pred_id)),
            "confidence": round(confidence, 4),
            "ai_score": round(ai_score, 2),
            "human_score": round(human_score, 2),
            "text_length": len(text)
        }
