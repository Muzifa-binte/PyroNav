# PyroNav — Federated Learning Layer

**Member 2 | Decision Engine**

---

## Purpose

The FL layer augments the existing OSHA/NFPA rule engine with a room-aware anomaly detector, addressing two failure modes of pure threshold systems:

| Failure mode | Example | Rule engine | FL layer |
|---|---|---|---|
| Silent anomaly | Blood Bank at 22°C (threshold: 45°C) | NORMAL ✗ | Detects deviation from cold baseline ✓ |
| False alarm | Operating Theatre at 38°C (baseline ~32°C) | WARNING ✗ | Low anomaly score suppresses it ✓ |

---

## Architecture

```
Sensor Reading
      │
      ▼
┌─────────────────────────┐
│  Layer 1: Rule Engine   │  weight 0.70
│  OSHA/NFPA thresholds   │
└──────────┬──────────────┘
           │  CRITICAL → hard constraint (FL cannot downgrade)
           │  otherwise → pass to Layer 2
           ▼
┌─────────────────────────┐
│  Layer 2: FL Anomaly    │  weight 0.30
│  Zone-routed model      │
└──────────┬──────────────┘
           │
           ▼
     Combined Score
  (rule×0.70 + fl×0.30)
     → Hazard Level
```

**Inference routing:** each room is scored against its *own zone's* model
(Zone A clinical / Zone B cold-chain), not the FedAvg average. The global
model — the sample-weighted average of both zone models — is retained as the
aggregation artifact and the fallback for unassigned rooms (corridors,
reception), with a dampening factor of 0.60 because its averaged baseline is
less certain.

**Silent-anomaly escalation:** if the rules report NORMAL or UNKNOWN but the
FL score is ≥ 0.80, the room escalates to WARNING on FL's own authority
(reason code `FL_SILENT_ANOMALY`). This is the case the rule engine
structurally cannot see — global thresholds, per-room baselines.

**Escalation-only blend:** when both layers agree enough to blend, the FL
score can only RAISE the rule level, never lower it. A rule WARNING stays
WARNING even if the zone model finds the reading unremarkable.

**Suppression (out of scope):** lowering a rule-triggered level because the
zone model considers the reading normal is *not* enabled. Design constraint:
rules represent safety standards; a model suppressing them would need
per-room rolling baselines and is documented as future work.

---

## Federated Learning Design

### Two zones (clients)

| Zone | Rooms | Baseline characteristic |
|---|---|---|
| Zone A — Clinical/High-Risk | ICU, OT, ED, General Ward, Maternity | Elevated temp/smoke from surgical equipment |
| Zone B — Support/Cold-Chain | Blood Bank, Pharmacy, Lab, Admin, Cafeteria | Cold/low baselines, cold-chain sensitive |

### Algorithm: FedAvg (McMahan et al., 2017)

```
global_weight = Σ (n_k / n_total) × w_k
```

Each zone trains a local logistic regression on its own 1000-record dataset. Only the **weight vectors** are shared — no raw sensor data. The global model is the sample-weighted average.

### Why logistic regression?
- Interpretable: weight vector shows feature importance
- Fast: ~1 second training, no GPU needed
- Appropriate: binary anomaly classification (normal / anomalous)
- Defensible: standard choice for federated proof-of-concept (matches FL literature)

---

## Dataset

Synthetic, physics-informed. Parameters sourced from:
- **ASHRAE Standard 170** — healthcare facility ventilation baselines
- **NIST TN 1283** — heat detector response characteristics  
- **OSHA 29 CFR 1910.303** — electrical load guidelines

**Zone A baseline:** temp μ=32°C, smoke μ=12ppm, CO μ=18ppm, current μ=11A  
**Zone B baseline:** temp μ=8°C, smoke μ=5ppm, CO μ=8ppm, current μ=4A

Anomaly rate: 15% | Records: 1000 per zone | Seed: fixed (reproducible)

**Disclaimer:** Synthetic data for academic prototype only. The model is advisory — the OSHA/NFPA rule engine retains full authority over CRITICAL classifications.

---

## Files

| File | Purpose |
|---|---|
| `data_generator.py` | Generates Zone A and Zone B CSV datasets |
| `local_trainer.py` | Trains local logistic regression per zone |
| `federated_aggregator.py` | FedAvg aggregation → global model |
| `fl_predictor.py` | Runtime inference: anomaly score for a room (zone-routed) |
| `precedence_engine.py` | Combines rule score + FL score; silent-anomaly escalation |
| `trainer_runner.py` | Orchestrates full pipeline; called at API startup |
| `fl_model.pkl` | Saved global FedAvg model (aggregation artifact) |
| `fl_zone_models.pkl` | Saved zone-local models (used for inference) |
| `fl_model.json` | Human-readable model metadata |
| `datasets/` | Generated CSV datasets + metadata.json |

---

## Precedence score mapping

| Combined score | Hazard level |
|---|---|
| ≥ 0.85 | CRITICAL |
| ≥ 0.60 | HIGH_RISK |
| ≥ 0.35 | WARNING |
| < 0.35 | NORMAL |

CRITICAL from the rule engine is a **hard constraint** — it cannot be downgraded regardless of FL score.

FL alone escalates NORMAL/UNKNOWN → **WARNING** when the zone-model score is ≥ 0.80 (silent anomaly). FL alone can never produce HIGH_RISK or CRITICAL.
