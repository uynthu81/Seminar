import torch
import numpy as np
from transformers import AutoTokenizer, AutoModelForSequenceClassification
import os

class AIDetector:
    def __init__(self, model_path="model"):
        """
        Initialize AI detector with trained model
        """
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        
        # Load tokenizer and model
        self.tokenizer = AutoTokenizer.from_pretrained(model_path)
        self.model = AutoModelForSequenceClassification.from_pretrained(model_path)
        self.model.to(self.device)
        self.model.eval()
        
        # Labels: 0 = human, 1 = AI
        self.labels = ["human", "AI"]
    
    def predict(self, text, max_length=512):
        """
        Predict if text is AI-generated
        """
        # Tokenize input
        inputs = self.tokenizer(
            text,
            truncation=True,
            padding=True,
            max_length=max_length,
            return_tensors="pt"
        )
        
        # Move to device
        inputs = {k: v.to(self.device) for k, v in inputs.items()}
        
        # Predict
        with torch.no_grad():
            outputs = self.model(**inputs)
            probabilities = torch.nn.functional.softmax(outputs.logits, dim=-1)
            prediction = torch.argmax(probabilities, dim=-1).item()
            confidence = probabilities[0][prediction].item()
            
            # Convert to percentages
            ai_score = probabilities[0][1].item() * 100
            human_score = probabilities[0][0].item() * 100
            
            return {
                "prediction": self.labels[prediction],
                "confidence": confidence,
                "ai_score": round(ai_score, 2),
                "human_score": round(human_score, 2),
                "text_length": len(text)
            }
    
    def batch_predict(self, texts):
        """
        Predict multiple texts at once
        """
        results = []
        for text in texts:
            results.append(self.predict(text))
        return results