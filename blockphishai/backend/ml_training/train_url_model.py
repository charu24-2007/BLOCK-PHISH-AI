import pandas as pd
import xgboost as xgb
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, accuracy_score
import joblib
import os

def train():
    print("Downloading PhishTank and Alexa datasets...")
    # Simulation: In a real script, we would use requests to download
    # For now, we assume local CSV files exist in datasets/
    
    # Mock data generation for demonstration
    data = {
        'length': [20, 100, 30, 200],
        'dot_count': [1, 5, 2, 6],
        'has_ip': [0, 1, 0, 1],
        'label': [0, 1, 0, 1] # 0 = safe, 1 = phishing
    }
    df = pd.DataFrame(data)
    
    X = df.drop('label', axis=1)
    y = df['label']
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    print("Training XGBoost Classifier...")
    model = xgb.XGBClassifier(
        n_estimators=100,
        max_depth=5,
        learning_rate=0.1,
        objective='binary:logistic'
    )
    model.fit(X_train, y_train)
    
    y_pred = model.predict(X_test)
    print(f"Accuracy: {accuracy_score(y_test, y_pred)}")
    print(classification_report(y_test, y_pred))
    
    os.makedirs("../models", exist_ok=True)
    joblib.dump(model, "../models/url_model.pkl")
    print("Model saved to ../models/url_model.pkl")

if __name__ == "__main__":
    train()
