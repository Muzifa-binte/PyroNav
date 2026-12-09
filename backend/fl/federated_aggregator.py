"""
Federated Aggregator — PyroNav Federated Learning
Member 2: Decision Engine / FL Layer

Implements FedAvg (McMahan et al., 2017) over two local models.

FedAvg formula:
    global_weight = Σ (n_k / n_total) × w_k     for each client k

Where:
    n_k     = number of training samples in client k
    n_total = total samples across all clients
    w_k     = weight vector from client k's local model

The global scaler is also computed as a weighted average of the two
local scalers so that incoming live readings can be normalised
consistently regardless of which zone they originate from.
"""

import json
import pickle
from dataclasses import dataclass
from pathlib import Path

import numpy as np

from fl.local_trainer import LocalModel


@dataclass
class GlobalModel:
    """Aggregated FL model — used at inference time."""
    coef:        np.ndarray   # (1, n_features)
    intercept:   np.ndarray   # (1,)
    scaler_mean: np.ndarray   # (n_features,)
    scaler_std:  np.ndarray   # (n_features,)
    # Metadata
    client_zones:  list[str]
    client_accs:   list[float]
    total_samples: int


def fedavg(local_models: list[LocalModel]) -> GlobalModel:
    """
    Aggregate local models using weighted FedAvg.

    Args:
        local_models: List of LocalModel from each participating zone

    Returns:
        GlobalModel with averaged weights
    """
    if not local_models:
        raise ValueError("No local models to aggregate")

    total_n = sum(m.n_samples for m in local_models)

    # Weighted average of coefficients
    agg_coef = np.zeros_like(local_models[0].coef, dtype=float)
    agg_intercept = np.zeros_like(local_models[0].intercept, dtype=float)
    agg_scaler_mean = np.zeros_like(local_models[0].scaler_mean, dtype=float)
    agg_scaler_std  = np.zeros_like(local_models[0].scaler_std,  dtype=float)

    for m in local_models:
        w = m.n_samples / total_n
        agg_coef          += w * m.coef
        agg_intercept     += w * m.intercept
        agg_scaler_mean   += w * m.scaler_mean
        agg_scaler_std    += w * m.scaler_std

    return GlobalModel(
        coef          = agg_coef,
        intercept     = agg_intercept,
        scaler_mean   = agg_scaler_mean,
        scaler_std    = agg_scaler_std,
        client_zones  = [m.zone_key for m in local_models],
        client_accs   = [m.train_acc for m in local_models],
        total_samples = total_n,
    )


def save_global_model(model: GlobalModel, path: Path) -> None:
    """Persist the global model and its metadata."""
    path.parent.mkdir(parents=True, exist_ok=True)

    # Binary weights
    with open(path, "wb") as f:
        pickle.dump(model, f)

    # Human-readable metadata alongside
    meta = {
        "algorithm":      "FedAvg (McMahan et al. 2017)",
        "client_zones":   model.client_zones,
        "client_accs":    {z: a for z, a in zip(model.client_zones, model.client_accs)},
        "total_samples":  model.total_samples,
        "coef_shape":     list(model.coef.shape),
        "note": (
            "Global model is a sample-weighted average of two zone-local "
            "logistic regressions. Used as the FL layer in the precedence engine. "
            "Rules (OSHA/NFPA thresholds) always take priority."
        ),
    }
    with open(path.with_suffix(".json"), "w") as f:
        json.dump(meta, f, indent=2)


def load_global_model(path: Path) -> GlobalModel:
    """Load a persisted global model."""
    with open(path, "rb") as f:
        return pickle.load(f)


# ── Zone models (per-zone inference) ─────────────────────────────────────────
# The global FedAvg model is kept for audit/demo of the aggregation step, but
# inference routes to the room's OWN zone model: the averaged model knows
# neither zone, which made the zone baselines invisible at runtime.

def save_zone_models(local_models: list, path: Path) -> None:
    """Persist every zone-local model (FedAvg shares weights, not data —
    the same artifact set, kept per-zone for routing)."""
    path.parent.mkdir(parents=True, exist_ok=True)
    payload = {m.zone_key: m for m in local_models}
    with open(path, "wb") as f:
        pickle.dump(payload, f)


def load_zone_models(path: Path) -> dict:
    """Load {zone_key: LocalModel}."""
    with open(path, "rb") as f:
        return pickle.load(f)
