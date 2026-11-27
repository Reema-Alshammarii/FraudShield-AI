# AI_Integration

This folder contains the files required to connect the Financial Fraud Detection
Machine Learning model to a FastAPI backend.

## Files

- `best_fraud_detection_model.joblib` — trained model selected by F1/Recall/PR-AUC.
- `model_metadata.json` — feature order, target meaning, training settings, and library versions.
- `predict_helper.py` — Python prediction helper for FastAPI.
- `model_comparison.csv` — evaluation results for the three trained models.
- `requirements.txt` — Python dependencies.
- `README.md` — this guide.

## Selected model

**Random Forest**

The model was trained using an 80/20 stratified train/test split.
Class imbalance was handled on the training set only using RandomUnderSampler
followed by SMOTE.

### Important preprocessing answer

The `joblib` file is self-contained for inference.

SMOTE and undersampling are **training-only** techniques and must NOT be applied
to a single transaction sent by FastAPI.

The selected model is `Random Forest`. For this saved model, the backend only needs
to create a numeric DataFrame using the exact feature order below and call
`predict()` / `predict_proba()`.

## Input features

Send exactly these 30 numeric fields, in this order:

`Time, V1, V2, V3, V4, V5, V6, V7, V8, V9, V10, V11, V12, V13, V14, V15, V16, V17, V18, V19, V20, V21, V22, V23, V24, V25, V26, V27, V28, Amount`

Do **not** send `Class`. `Class` is the training target.

## Output

```json
{
  "prediction": 0,
  "classification": "Legitimate",
  "risk_probability": 0.03,
  "risk_percentage": 3.0
}
```

Meaning:
- `prediction`: 0 = legitimate, 1 = fraudulent.
- `classification`: readable label.
- `risk_probability`: model probability for class 1, between 0 and 1.
- `risk_percentage`: the same probability as a percentage.

## Example

A real first-row example from the supplied dataset was tested successfully
after reloading the `.joblib` file.

### Example output from the verification test

```json
{
  "prediction": 0,
  "classification": "Legitimate",
  "risk_probability": 0.165,
  "risk_percentage": 16.5
}
```

## Run the helper

From this folder:

```bash
python -m pip install -r requirements.txt
```

Then the helper can be imported from FastAPI:

```python
from predict_helper import predict_transaction

result = predict_transaction(transaction_dict)
```

## FastAPI flow

React / Frontend
→ `POST /predict`
→ FastAPI validates the 30 numeric fields
→ `predict_transaction()`
→ `.joblib` model
→ prediction + risk probability
→ JSON response

## Model comparison

See `model_comparison.csv` for the measured Accuracy, Precision, Recall,
F1, ROC-AUC, PR-AUC and confusion-matrix counts.

## Compatibility

Training environment versions used for this package:

- Python: 3.12+ recommended
- pandas: 2.2.3
- numpy: 2.3.5
- scikit-learn: 1.8.0
- imbalanced-learn: 0.14.1
- joblib: 1.5.3

Using the pinned versions in `requirements.txt` is recommended to reduce
serialization/version compatibility problems with the `.joblib` file.
