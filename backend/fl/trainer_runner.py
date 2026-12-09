"""
Trainer Runner — PyroNav Federated Learning
Member 2: Decision Engine / FL Layer

Orchestrates the full FL training pipeline:
  1. Generate zone datasets (if not already on disk)
  2. Train local models for Zone A and Zone B
  3. Aggregate via FedAvg
  4. Save the global model

Called once at API startup if no model file exists.
Takes ~2 seconds on any modern laptop.
"""

import logging
from pathlib import Path

logger = logging.getLogger("fl.trainer_runner")

MODEL_PATH_DEFAULT = Path(__file__).parent / "fl_model.pkl"


def run_fl_training(model_path: Path = MODEL_PATH_DEFAULT) -> None:
    """
    Full training pipeline: generate data → local train → FedAvg → save.
    """
    from fl.data_generator import save_datasets
    from fl.local_trainer import train_local_model
    from fl.federated_aggregator import (
        fedavg, save_global_model, save_zone_models,
    )

    logger.info("FL training pipeline starting...")

    # Step 1 — Generate datasets (idempotent, skips if files exist)
    dataset_dir = Path(__file__).parent / "datasets"
    path_a = dataset_dir / "zone_a_dataset.csv"
    path_b = dataset_dir / "zone_b_dataset.csv"

    if not path_a.exists() or not path_b.exists():
        logger.info("Generating zone datasets...")
        path_a, path_b = save_datasets(dataset_dir)
        logger.info(f"  Zone A → {path_a.name}  ({path_a.stat().st_size // 1024} KB)")
        logger.info(f"  Zone B → {path_b.name}  ({path_b.stat().st_size // 1024} KB)")
    else:
        logger.info("Zone datasets already exist, skipping generation.")

    # Step 2 — Train local models
    logger.info("Training local model — Zone A (Clinical/High-Risk)...")
    model_a = train_local_model(path_a, "zone_a")
    logger.info(f"  Zone A training accuracy: {model_a.train_acc:.1%}")

    logger.info("Training local model — Zone B (Support/Cold-Chain)...")
    model_b = train_local_model(path_b, "zone_b")
    logger.info(f"  Zone B training accuracy: {model_b.train_acc:.1%}")

    # Step 3 — FedAvg aggregation (kept for the aggregation demo/audit)
    logger.info("Aggregating via FedAvg...")
    global_model = fedavg([model_a, model_b])
    logger.info(
        f"  Global model — {global_model.total_samples} total samples, "
        f"zones: {global_model.client_zones}"
    )

    # Step 4 — Persist (global + per-zone models for zone-routed inference)
    save_global_model(global_model, model_path)
    zones_path = model_path.with_name("fl_zone_models.pkl")
    save_zone_models([model_a, model_b], zones_path)
    logger.info(f"Global FL model saved → {model_path}")
    logger.info(f"Zone-local models saved → {zones_path}")


def ensure_model_trained(model_path: Path = MODEL_PATH_DEFAULT) -> None:
    """Train the FL models if they don't already exist."""
    zones_path = model_path.with_name("fl_zone_models.pkl")
    if model_path.exists() and zones_path.exists():
        logger.debug(f"FL models already exist at {model_path.parent}, skipping training.")
        return
    logger.info("FL models not found — running training pipeline.")
    run_fl_training(model_path)


if __name__ == "__main__":
    import logging
    logging.basicConfig(level=logging.INFO,
                        format="%(levelname)s  %(name)s  %(message)s")
    run_fl_training()
    print("✅ FL training complete.")
