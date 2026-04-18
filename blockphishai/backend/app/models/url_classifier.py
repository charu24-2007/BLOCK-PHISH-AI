import joblib
import pandas as pd
import numpy as np
from typing import Dict, Any

class URLClassifier:
    def __init__(self, model_path: str = "models/url_model.pkl"):
        try:
            self.model = joblib.load(model_path)
        except:
            self.model = None
            
    def predict(self, features: Dict[str, Any]) -> float:
        if not self.model:
            # Fallback if model not loaded
            return 0.5
        
        df = pd.DataFrame([features])
        # Ensure feature order matches training
        # ... feature engineering logic ...
        return float(self.model.predict_proba(df)[0][1])
