"""
FL Local Trainer — PyroNav Federated Learning
Member 2: Decision Engine / FL Layer

Trains a logistic regression model on one zone's dataset.
Returns the model's weight vector — the only artifact shared in FedAvg.
No raw data leaves the zone.

Model: LogisticRegression (sklearn)
  Input features: [temperature, smoke, co, current]  (z-score normalised)
  Output:         anomaly probability 0.0–1.0
"""

import csv
import json
from pathlib import Path
from typing import NamedTuple

import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler

FEATURES = ["temperature", "smoke", "co", "current"]


class LocalModel(NamedTuple):
    """Everything needed for FedAvg aggregation."""
    zone_key:    str
    coef:        np.ndarray   # shape (1, n_features)
    intercept:   np.ndarray   # shape (1,)
    scaler_mean: np.ndarray   # shape (n_features,)
    scaler_std:  np.ndarray   # shape (n_features,)
    n_samples:   int
    train_acc:   float


def _load_csv(path: Path) -> tuple[np.ndarray, np.ndarray]:
    """Read a dataset CSV → (X, y)."""
    X, y = [], []
    with open(path, newline="") as f:
        for row in csv.DictReader(f):
            X.append([float(row[f]) for f in FEATURES])
            y.append(int(row["label"]))
    return np.array(X), np.array(y)


def train_local_model(dataset_path: Path, zone_key: str) -> LocalModel:
    """
    Train a logistic regression on one zone's dataset.

    Args:
        dataset_path: Path to the zone's CSV file
        zone_key: Identifier string ('zone_a' or 'zone_b')

    Returns:
        LocalModel with weights ready for FedAvg
    """
    X, y = _load_csv(dataset_path)

    # Z-score normalisation — each zone normalises against its own mean/std
    # so that the two zones' weight vectors live in a comparable space.
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)

    clf = LogisticRegression(
        max_iter=1000,
        random_state=0,
        solver="lbfgs",
        C=1.0,
    )
    clf.fit(X_scaled, y)

    acc = clf.score(X_scaled, y)

    return LocalModel(
        zone_key    = zone_key,
        coef        = clf.coef_,            # (1, 4)
        intercept   = clf.intercept_,       # (1,)
        scaler_mean = scaler.mean_,         # (4,)
        scaler_std  = scaler.scale_,        # (4,)
        n_samples   = len(y),
        train_acc   = round(acc, 4),
    )


if __name__ == "__main__":
    from fl.data_generator import save_datasets

    p_a, p_b = save_datasets()
    m_a = train_local_model(p_a, "zone_a")
    m_b = train_local_model(p_b, "zone_b")

    print(f"Zone A — acc={m_a.train_acc}  coef={m_a.coef}")
    print(f"Zone B — acc={m_b.train_acc}  coef={m_b.coef}")
