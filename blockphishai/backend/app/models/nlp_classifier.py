from transformers import AutoTokenizer, AutoModelForSequenceClassification
import torch
import torch.nn.functional as F

class NLPClassifier:
    def __init__(self, model_name: str = "roberta-base"):
        self.tokenizer = AutoTokenizer.from_pretrained(model_name)
        # In production, use the fine-tuned model path
        self.model = AutoModelForSequenceClassification.from_pretrained(model_name, num_labels=3)
        self.labels = ["safe", "spam", "phishing"]

    def predict(self, text: str):
        inputs = self.tokenizer(text, return_tensors="pt", truncation=True, max_length=512)
        with torch.no_grad():
            outputs = self.model(**inputs)
            probs = F.softmax(outputs.logits, dim=1)
            
        conf, pred_idx = torch.max(probs, dim=1)
        return {
            "label": self.labels[pred_idx.item()],
            "confidence": conf.item(),
            "probs": {self.labels[i]: probs[0][i].item() for i in range(3)}
        }
