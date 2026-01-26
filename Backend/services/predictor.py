import os
import torch
import logging
import traceback
from transformers import (
    AutoTokenizer,
    XLMRobertaConfig,
    XLMRobertaForSequenceClassification
)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class AIDetector:
    def __init__(self, model_dir: str = "model"):
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        self.model_dir = model_dir
        self.model = None
        self.tokenizer = None
        self.labels = {0: "human", 1: "AI"}

        logger.info(f"📦 Loading model from: {model_dir}")
        logger.info(f"🖥️ Device: {self.device}")

        try:
            # =========================
            # 1️⃣ TOKENIZER (SentencePiece)
            # =========================
            self.tokenizer = AutoTokenizer.from_pretrained(
                model_dir,
                use_fast=False
            )

            # =========================
            # 2️⃣ CONFIG (XLM-R LARGE)
            # =========================
            config = XLMRobertaConfig.from_pretrained(model_dir)
            config.num_labels = 2
            config.problem_type = "single_label_classification"
            config.id2label = {0: "human", 1: "AI"}
            config.label2id = {"human": 0, "AI": 1}

            # =========================
            # 3️⃣ INIT MODEL (EMPTY)
            # =========================
            self.model = XLMRobertaForSequenceClassification(config)

            # =========================
            # 4️⃣ LOAD CHECKPOINT
            # =========================
            weight_path = os.path.join(model_dir, "pytorch_model.bin")
            if not os.path.exists(weight_path):
                raise FileNotFoundError("❌ pytorch_model.bin not found")

            raw_state_dict = torch.load(weight_path, map_location="cpu")

            # 👉 STRIP "model." PREFIX (QUAN TRỌNG)
            state_dict = {}
            for k, v in raw_state_dict.items():
                if k.startswith("model."):
                    state_dict[k.replace("model.", "", 1)] = v
                else:
                    state_dict[k] = v

            # LOAD WEIGHTS
            self.model.load_state_dict(state_dict, strict=True)

            self.model.to(self.device)
            self.model.eval()

            self.labels = config.id2label

            logger.info("✅ MODEL LOADED SUCCESSFULLY")
            logger.info(
                f"Classifier shape: {self.model.classifier.out_proj.weight.shape}"
            )

        except Exception:
            logger.error("❌ MODEL LOAD FAILED")
            traceback.print_exc()

    # =========================
    # CHECK MODEL READY
    # =========================
    def is_ready(self):
        return self.model is not None and self.tokenizer is not None

    # =========================
    # PREDICT
    # =========================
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
        confidence = probs[0, pred_id].item()

        human_score = probs[0, 0].item() * 100
        ai_score = probs[0, 1].item() * 100

        return {
            "prediction": self.labels[pred_id],
            "confidence": round(confidence, 4),
            "ai_score": round(ai_score, 2),
            "human_score": round(human_score, 2),
            "text_length": len(text)
        }
