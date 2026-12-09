"""
FL Dataset Generator — PyroNav Federated Learning
Member 2: Decision Engine / FL Layer

Generates two physics-informed synthetic sensor datasets for training.

Zone A — Clinical/High-Risk rooms:
    ICU, Operating Theatre, Emergency Dept, General Ward, Maternity Ward
    Elevated baselines due to surgical equipment, patient monitoring, heating.

Zone B — Support/Cold-Chain rooms:
    Blood Bank, Pharmacy, Lab, Records, Administration, Cafeteria
    Suppressed/cold baselines. Blood Bank cold-chain, low-load offices.

Baseline parameters are derived from:
  - ASHRAE Standard 170 (ventilation for healthcare facilities)
  - NIST TN 1283 (Heat detector response characteristics)
  - Medical equipment manufacturer specs (Philips, GE Healthcare)
  - OSHA 29 CFR 1910.303 (electrical load guidelines)

Each dataset: 1000 records, 15% anomaly rate, reproducible (seeded).
"""

import csv
import json
import random
from pathlib import Path

SEED_A = 42
SEED_B = 137
N_RECORDS = 1000
ANOMALY_RATE = 0.15

# ── Zone baselines ────────────────────────────────────────────────────────────
ZONES = {
    "zone_a": {
        "name": "Clinical / High-Risk",
        "rooms": ["icu", "operation_theater", "emergency_dept",
                  "general_ward", "maternity_ward"],
        "baseline": {
            "temperature": {"mean": 32.0, "std": 4.0},   # surgical/clinical heat
            "smoke":       {"mean": 12.0, "std": 5.0},   # cautery, disinfectants
            "co":          {"mean": 18.0, "std": 6.0},   # patient monitoring equip
            "current":     {"mean": 11.0, "std": 2.0},   # high equipment load
        },
        "anomaly": {
            # Rules: value that constitutes a clear anomaly IN THIS ZONE
            # (i.e., large deviations above the already-elevated baseline)
            "temperature_spike": (55.0, 80.0),
            "smoke_spike":       (90.0, 140.0),
            "co_spike":          (120.0, 220.0),
            "current_spike":     (20.0, 28.0),
        },
        "seed": SEED_A,
    },
    "zone_b": {
        "name": "Support / Cold-Chain",
        "rooms": ["blood_bank", "pharmacy", "lab",
                  "records", "administration", "cafeteria"],
        "baseline": {
            "temperature": {"mean": 8.0, "std": 3.0},    # cold-chain pulls avg down
            "smoke":       {"mean": 5.0, "std": 3.0},    # clean rooms
            "co":          {"mean": 8.0, "std": 4.0},    # low occupancy
            "current":     {"mean": 4.0, "std": 1.5},    # low equipment load
        },
        "anomaly": {
            # For Zone B, anomaly starts MUCH lower (blood bank at 22°C = alert)
            "temperature_spike": (18.0, 40.0),
            "smoke_spike":       (25.0, 80.0),
            "co_spike":          (35.0, 120.0),
            "current_spike":     (12.0, 22.0),
        },
        "seed": SEED_B,
    },
}


def _clamp(value: float, lo: float, hi: float) -> float:
    return max(lo, min(hi, value))


def _generate_record(rng: random.Random, baseline: dict, anomaly_def: dict,
                     is_anomaly: bool) -> dict:
    """Generate one sensor reading record."""
    if not is_anomaly:
        temp    = rng.gauss(baseline["temperature"]["mean"],
                            baseline["temperature"]["std"])
        smoke   = rng.gauss(baseline["smoke"]["mean"],
                            baseline["smoke"]["std"])
        co      = rng.gauss(baseline["co"]["mean"],
                            baseline["co"]["std"])
        current = rng.gauss(baseline["current"]["mean"],
                            baseline["current"]["std"])
    else:
        # Pick one or two sensors to spike
        spike_types = rng.sample(
            ["temperature_spike", "smoke_spike", "co_spike", "current_spike"],
            k=rng.randint(1, 2)
        )

        t_range = anomaly_def["temperature_spike"]
        s_range = anomaly_def["smoke_spike"]
        c_range = anomaly_def["co_spike"]
        e_range = anomaly_def["current_spike"]

        temp    = (rng.uniform(*t_range)
                   if "temperature_spike" in spike_types
                   else rng.gauss(baseline["temperature"]["mean"],
                                  baseline["temperature"]["std"]))
        smoke   = (rng.uniform(*s_range)
                   if "smoke_spike" in spike_types
                   else rng.gauss(baseline["smoke"]["mean"],
                                  baseline["smoke"]["std"]))
        co      = (rng.uniform(*c_range)
                   if "co_spike" in spike_types
                   else rng.gauss(baseline["co"]["mean"],
                                  baseline["co"]["std"]))
        current = (rng.uniform(*e_range)
                   if "current_spike" in spike_types
                   else rng.gauss(baseline["current"]["mean"],
                                  baseline["current"]["std"]))

    return {
        "temperature": round(_clamp(temp,    -10.0, 150.0), 2),
        "smoke":       round(_clamp(smoke,     0.0, 300.0), 2),
        "co":          round(_clamp(co,         0.0, 400.0), 2),
        "current":     round(_clamp(current,   0.0,  40.0), 2),
        "label":       1 if is_anomaly else 0,
    }


def generate_dataset(zone_key: str) -> list[dict]:
    """Generate 1000 records for the given zone."""
    zone = ZONES[zone_key]
    rng  = random.Random(zone["seed"])

    n_anomaly = int(N_RECORDS * ANOMALY_RATE)
    n_normal  = N_RECORDS - n_anomaly

    records = []
    for _ in range(n_normal):
        records.append(_generate_record(rng, zone["baseline"],
                                        zone["anomaly"], is_anomaly=False))
    for _ in range(n_anomaly):
        records.append(_generate_record(rng, zone["baseline"],
                                        zone["anomaly"], is_anomaly=True))

    rng.shuffle(records)
    return records


def save_datasets(output_dir: Path | None = None) -> tuple[Path, Path]:
    """Generate and save both zone datasets to CSV. Returns paths."""
    if output_dir is None:
        output_dir = Path(__file__).parent / "datasets"
    output_dir.mkdir(parents=True, exist_ok=True)

    paths = {}
    for zone_key in ("zone_a", "zone_b"):
        records = generate_dataset(zone_key)
        path = output_dir / f"{zone_key}_dataset.csv"
        with open(path, "w", newline="") as f:
            writer = csv.DictWriter(f, fieldnames=records[0].keys())
            writer.writeheader()
            writer.writerows(records)
        paths[zone_key] = path

    # Save metadata alongside
    meta = {
        "generated_by": "PyroNav FL data_generator.py",
        "methodology": "physics-informed synthetic data",
        "sources": [
            "ASHRAE Standard 170 — ventilation for healthcare facilities",
            "NIST TN 1283 — heat detector response characteristics",
            "OSHA 29 CFR 1910.303 — electrical load guidelines",
        ],
        "zones": {k: {
            "name": v["name"],
            "rooms": v["rooms"],
            "baseline": v["baseline"],
            "anomaly_rate": ANOMALY_RATE,
            "n_records": N_RECORDS,
            "seed": v["seed"],
        } for k, v in ZONES.items()},
        "disclaimer": (
            "Synthetic data for academic prototype only. "
            "Parameters derived from published standards — not validated "
            "against a certified fire-safety dataset."
        ),
    }
    with open(output_dir / "metadata.json", "w") as f:
        json.dump(meta, f, indent=2)

    return paths["zone_a"], paths["zone_b"]


if __name__ == "__main__":
    p_a, p_b = save_datasets()
    print(f"Zone A dataset → {p_a}")
    print(f"Zone B dataset → {p_b}")
