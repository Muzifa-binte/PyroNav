"""
FL Predictor — PyroNav Federated Learning
Member 2: Decision Engine / FL Layer

Runtime inference: given a room's sensor readings, returns an anomaly
probability (0.0 = perfectly normal, 1.0 = strong anomaly signal).

Zone routing:
    Clinical/High-Risk rooms (zone_a) → Zone A model (elevated baseline)
    Support/Cold-Chain rooms  (zone_b) → Zone B model (cold baseline)
    Unassigned rooms          → global FedAvg model (uncertainty bump)

The per-zone models are used for inference because the FedAvg-averaged
global model knows neither zone: averaging a 32°C clinical baseline with
an 8°C cold-chain baseline made every zone-specific deviation invisible.
The global model is retained for the aggregation demo and as the fallback.

Loaded once at startup and cached.
"""

import logging
from pathlib import Path
from typing import Optional

import numpy as np

from fl.federated_aggregator import GlobalModel, load_global_model, load_zone_models
from fl.trainer_runner import ensure_model_trained

logger = logging.getLogger("fl.predictor")

# ── Zone membership map ───────────────────────────────────────────────────────
# Aligned with data_generator.ZONES room lists (fix: emergency_dept vs
# emergency_ward, dedup cafeteria).
ZONE_A_ROOMS = frozenset([
    "icu", "operation_theater", "emergency_dept", "emergency_ward",
    "general_ward", "maternity_ward",
])
# Zone B is intentionally narrow: ONLY genuinely cold-chain rooms.
# Blood bank requires refrigeration (~4°C baseline) — 22°C is dangerous there.
# Pharmacy cold-storage also qualifies. All other "support" rooms run at
# normal ambient temperature (20-25°C) and must NOT use the cold baseline model
# or they will show false anomalies at room temperature.
ZONE_B_ROOMS = frozenset([
    "blood_bank",
    "pharmacy",
])

FEATURES = ["temperature", "smoke", "co", "current"]

# Sensor-type → feature name mapping
SENSOR_VALUE_MAP = {
    "smoke_heat":  {"smoke": "smoke", "temperature": "temperature"},
    "co":          {"co_level": "co", "co": "co"},
    "current":     {"current": "current"},
    "electrical":  {"current": "current"},
    "temperature": {"temperature": "temperature"},
}

MODEL_PATH = Path(__file__).parent / "fl_model.pkl"
ZONES_PATH = Path(__file__).parent / "fl_zone_models.pkl"

_global_model: Optional[GlobalModel] = None
_zone_models: Optional[dict] = None

# Rooms not in either zone (corridors, reception, ...) fall back to the
# global model; its averaged baseline is less certain, so the score is
# slightly dampened to avoid false escalations on rooms we never trained for.
_UNASSIGNED_DAMP = 0.60


def _ensure_loaded() -> None:
    global _global_model, _zone_models
    if _global_model is None or _zone_models is None:
        ensure_model_trained(MODEL_PATH)
        _global_model = load_global_model(MODEL_PATH)
        _zone_models = load_zone_models(ZONES_PATH)
        logger.info(
            f"FL models loaded — zones: {list(_zone_models.keys())}, "
            f"global samples: {_global_model.total_samples}"
        )


def _zone_of(room_id: str) -> Optional[str]:
    if room_id in ZONE_A_ROOMS:
        return "zone_a"
    if room_id in ZONE_B_ROOMS:
        return "zone_b"
    return None


def _forward(model, feats: dict) -> float:
    """Logistic-regression forward pass against a model (zone or global)."""
    mean, std = model.scaler_mean, model.scaler_std
    x = np.array([
        feats.get(f, float(mean[i]))
        for i, f in enumerate(FEATURES)
    ], dtype=float).reshape(1, -1)
    x_scaled = (x - mean) / np.where(std > 0, std, 1.0)
    logit = float(np.dot(x_scaled, model.coef.T).item() + model.intercept.item())
    return 1.0 / (1.0 + np.exp(-logit))


def _extract_features(readings: list[dict]) -> dict[str, float]:
    """
    Extract the four feature values from a list of sensor readings.
    Takes the most extreme (highest) value per feature when multiple
    sensors report the same measurement.
    """
    feats: dict[str, float] = {}
    for reading in readings:
        sensor_type = reading.get("sensor_type") or reading.get("type", "")
        values = reading.get("values") or {}

        # Flat reading dict (from FL test harness)
        if not values:
            for feat in FEATURES:
                v = reading.get(feat)
                if v is not None:
                    feats[feat] = max(feats.get(feat, v), float(v))
            continue

        mapping = SENSOR_VALUE_MAP.get(sensor_type, {})
        for raw_key, feat_name in mapping.items():
            v = values.get(raw_key)
            if v is not None:
                feats[feat_name] = max(feats.get(feat_name, float(v)), float(v))

    return feats


def predict(room_id: str, readings: list[dict]) -> float:
    """
    Return the FL anomaly probability for a room's current sensor readings.

    Inference is routed to the room's zone model so the score is measured
    against that zone's baseline. Unassigned rooms use the global FedAvg
    model with a dampening factor (less certain baseline).

    Args:
        room_id:  Room identifier (used for zone routing)
        readings: List of sensor reading dicts

    Returns:
        float in [0.0, 1.0] — higher = more anomalous
    """
    _ensure_loaded()
    feats = _extract_features(readings)

    if not feats:
        # No usable readings — mild uncertainty score
        return 0.25

    zone_key = _zone_of(room_id)
    if zone_key and zone_key in _zone_models:
        model = _zone_models[zone_key]
        prob = _forward(model, feats)
    else:
        # Global fallback for unassigned rooms — dampened
        prob = _forward(_global_model, feats) * _UNASSIGNED_DAMP

    return round(float(min(1.0, prob)), 4)
