"""
Dar Mahmas / Financial Fraud Detection
FastAPI integration helper.

Expected input: dictionary containing Time, V1..V28, Amount.
Do NOT send the Class column.
"""

import json
from pathlib import Path

import joblib
import pandas as pd

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "best_fraud_detection_model.joblib"
METADATA_PATH = BASE_DIR / "model_metadata.json"

model = joblib.load(MODEL_PATH)

with open(METADATA_PATH, "r", encoding="utf-8") as f:
    metadata = json.load(f)

FEATURE_ORDER = metadata["feature_order"]


def predict_transaction(transaction: dict) -> dict:
    missing = [feature for feature in FEATURE_ORDER if feature not in transaction]
    if missing:
        raise ValueError(f"Missing required features: {missing}")

    row = {feature: float(transaction[feature]) for feature in FEATURE_ORDER}
    X = pd.DataFrame([row], columns=FEATURE_ORDER)

    prediction = int(model.predict(X)[0])

    if hasattr(model, "predict_proba"):
        risk_probability = float(model.predict_proba(X)[0][1])
    else:
        risk_probability = None

    return {
        "prediction": prediction,
        "classification": "Fraudulent" if prediction == 1 else "Legitimate",
        "risk_probability": risk_probability,
        "risk_percentage": round(risk_probability * 100, 2)
        if risk_probability is not None else None
    }
