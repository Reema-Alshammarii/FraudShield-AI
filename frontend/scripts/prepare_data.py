import json
import pandas as pd
from pathlib import Path

base_dir = Path(__file__).resolve().parent.parent

df = pd.read_csv(base_dir / "creditcard.csv")

features = ["Time"] + [f"V{i}" for i in range(1, 29)] + ["Amount"]

fraud = df[df["Class"] == 1]
legit = df[df["Class"] == 0]

samples = {
    "fraud": fraud.sample(5, random_state=1)[features].to_dict(orient="records"),
    "legit": legit.sample(5, random_state=1)[features].to_dict(orient="records")
}

output_path = base_dir / "src" / "data.json"

with open(output_path, "w", encoding="utf-8") as f:
    json.dump({"samples": samples}, f, indent=2, allow_nan=False)

print("Dataset samples generated successfully.")
print("Fraud samples:", len(samples["fraud"]))
print("Legitimate samples:", len(samples["legit"]))
print("Features per sample:", len(features))