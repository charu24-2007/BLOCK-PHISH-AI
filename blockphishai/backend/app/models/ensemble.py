from typing import Dict, Any, List
import logging

class EnsembleClassifier:
    def __init__(self):
        # In production, these would be actual model instances loaded with weights
        self.url_weight = 0.30
        self.nlp_weight = 0.30
        self.gnn_weight = 0.25
        self.visual_weight = 0.15
        
    async def predict_url(self, url: str, features: Dict[str, Any]) -> Dict[str, Any]:
        # Logic to combine url_classifier, gnn_analyzer, and cnn_visual
        # This is a simulation for now, but following the weighted ensemble logic
        
        url_score = self._sim_url_model(features)
        gnn_score = 0.1 # Simulated
        visual_score = 0.1 # Simulated
        
        final_score = (url_score * self.url_weight + 
                       gnn_score * self.gnn_weight + 
                       visual_score * self.visual_weight) * 3 # Normalized to 100
        
        final_score = min(100, int(final_score * 100))
        
        verdict = "safe"
        if final_score > 60: verdict = "phishing"
        elif final_score > 30: verdict = "suspicious"
        
        explanation = []
        if features.get("brand_in_subdomain"): explanation.append("Known brand name found in subdomain")
        if features.get("dot_count", 0) > 3: explanation.append("Excessive subdomains detected")
        if features.get("has_ip"): explanation.append("URL contains raw IP address")
        
        return {
            "risk_score": final_score,
            "verdict": verdict,
            "confidence": 0.92,
            "explanation": explanation or ["No suspicious patterns immediately obvious"]
        }

    async def predict_email(self, subject: str, body: str, sender: str) -> Dict[str, Any]:
        # Simulated NLP model (RoBERTa)
        score = 0
        reasons = []
        if "urgent" in body.lower() or "immediately" in body.lower():
            score += 40
            reasons.append("Urgency language detected (NLP Engine)")
        if "bank" in body.lower() and "verify" in body.lower():
            score += 30
            reasons.append("Credential harvesting pattern detected")
            
        verdict = "safe"
        if score > 60: verdict = "phishing"
        elif score > 30: verdict = "suspicious"
        
        return {
            "risk_score": score,
            "verdict": verdict,
            "confidence": 0.88,
            "explanation": reasons or ["Safe email patterns"]
        }

    async def predict_sms(self, message: str, sender_number: str) -> Dict[str, Any]:
        # Simulated SMishing detection
        score = 20
        if "http" in message:
            score += 50
            
        verdict = "safe"
        if score > 60: verdict = "phishing"
        elif score > 30: verdict = "suspicious"
        
        return {
            "risk_score": score,
            "verdict": verdict,
            "confidence": 0.85,
            "explanation": ["URL detected in SMS"] if "http" in message else ["Safe SMS"]
        }

    def _sim_url_model(self, features: Dict[str, Any]) -> float:
        # Simplified prediction logic based on features
        score = 0.1
        if features.get("brand_in_subdomain"): score += 0.5
        if features.get("dot_count", 0) > 4: score += 0.2
        if features.get("has_ip"): score += 0.3
        return min(1.0, score)
