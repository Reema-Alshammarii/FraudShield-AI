import json
import pandas as pd
import numpy as np
from pathlib import Path

base_dir = Path(__file__).resolve().parent.parent

df = pd.read_csv(base_dir / "creditcard.csv")

with open(base_dir / "src" / "data.json", encoding="utf-8") as f:
    data = json.load(f)

features = ["Time"] + [f"V{i}" for i in range(1, 29)] + ["Amount"]

assert set(data) == {"samples"}
assert set(data["samples"]) == {"fraud", "legit"}

for group, label in [("fraud", 1), ("legit", 0)]:
    samples = data["samples"][group]
    assert len(samples) == 5

    original = df[df["Class"] == label][features].to_numpy()

    for i, sample in enumerate(samples, 1):
        assert list(sample.keys()) == features

        values = np.array([sample[f] for f in features], dtype=float)

        assert np.isfinite(values).all()
        assert np.any(np.all(original == values, axis=1))

        print(f"{group.upper()} sample {i}: PASSED")

print("All 10 samples verified successfully.")
print("All samples match the original dataset.")
print("All samples contain 30 valid features.")