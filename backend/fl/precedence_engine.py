"""
Precedence Engine — PyroNav Federated Learning
Member 2: Decision Engine / FL Layer

Two-layer hazard classification:

    Layer 1 (weight 0.70): OSHA/NFPA rule engine
        Absolute thresholds — always overrides for CRITICAL.
        Validated safety standards take priority over any ML output.

    Layer 2 (weight 0.30): FL anomaly score
        Room-specific learned baseline.
        Catches silent anomalies (below threshold but unusual for this room)
        and suppresses false alarms (above threshold but normal for this room).

Combined score → mapped back to a hazard level:
    ≥ 0.85  →  CRITICAL
    ≥ 0.60  →  HIGH_RISK
    ≥ 0.35  →  WARNING
    <  0.35  →  NORMAL

Design principle:
    Rules are HARD constraints for CRITICAL — if rules say CRITICAL,
    the FL layer cannot downgrade it. This preserves certified safety behavior.
"""

import logging
from typing import Optional

logger = logging.getLogger("fl.precedence_engine")

# Layer weights — must sum to 1.0
RULE_WEIGHT = 0.70
FL_WEIGHT   = 0.30

# Map rule-engine hazard level → numeric score
RULE_SCORES = {
    "NORMAL":    0.00,
    "WARNING":   0.40,
    "HIGH_RISK": 0.70,
    "CRITICAL":  1.00,
    "UNKNOWN":   0.25,   # treat as mild uncertainty
}

# Severity order for the escalation-only guarantee
SEVERITY_ORDER = {"NORMAL": 0, "WARNING": 1, "HIGH_RISK": 2, "CRITICAL": 3}

# Combined score → hazard level
COMBINED_THRESHOLDS = [
    (0.85, "CRITICAL"),
    (0.60, "HIGH_RISK"),
    (0.35, "WARNING"),
    (0.00, "NORMAL"),
]

# FL-alone escalation: a room whose readings are strongly anomalous for its
# zone baseline — even though no rule threshold is crossed — is escalated to
# WARNING by the FL layer on its own. This is the "silent anomaly" case the
# rule engine structurally cannot catch (thresholds are global, baselines are
# per-room). CRITICAL remains rule-only (hard constraint, see below).
FL_SILENT_ANOMALY_THRESHOLD = 0.80
FL_SILENT_ANOMALY_REASON = "FL_SILENT_ANOMALY"
# Cold-chain rooms (blood bank, pharmacy) have a tighter threshold:
# even a moderate deviation from their cold baseline is concerning.
FL_COLD_CHAIN_THRESHOLD = 0.55
COLD_CHAIN_ROOMS = frozenset(["blood_bank", "pharmacy"])


def combined_hazard_level(
    rule_level: str,
    fl_score:   float,
    room_id:    Optional[str] = None,
) -> tuple[str, dict]:
    """
    Combine rule-engine result and FL anomaly score into a final hazard level.

    Args:
        rule_level: Hazard level from the threshold evaluator
                    ('NORMAL', 'WARNING', 'HIGH_RISK', 'CRITICAL', 'UNKNOWN')
        fl_score:   Anomaly probability from fl_predictor.predict()  [0.0, 1.0]
        room_id:    Optional room identifier for logging

    Returns:
        (final_hazard_level, diagnostics_dict)
    """
    # Hard constraint: CRITICAL from rules can NEVER be downgraded by FL
    if rule_level == "CRITICAL":
        return "CRITICAL", {
            "rule_level":   rule_level,
            "rule_score":   1.0,
            "fl_score":     fl_score,
            "combined":     1.0,
            "override":     "rules_critical_hard_constraint",
        }

    rule_score = RULE_SCORES.get(rule_level, 0.25)

    # ── FL silent-anomaly escalation ──────────────────────────────────────
    # Rules see nothing (NORMAL/UNKNOWN) but the zone model flags a strong
    # deviation from the room's baseline → WARNING from FL alone.
    # Cold-chain rooms (blood bank, pharmacy) use a lower threshold because
    # even modest warming from their cold baseline is a real concern.
    if rule_level in ("NORMAL", "UNKNOWN"):
        is_cold_chain = room_id in COLD_CHAIN_ROOMS if room_id else False
        threshold = FL_COLD_CHAIN_THRESHOLD if is_cold_chain else FL_SILENT_ANOMALY_THRESHOLD
        if fl_score >= threshold:
            reason = f"{FL_SILENT_ANOMALY_REASON}_COLD_CHAIN" if is_cold_chain else FL_SILENT_ANOMALY_REASON
            logger.info(
                f"[{room_id or '?'}] Silent anomaly: rules={rule_level}, "
                f"fl={fl_score:.2f} → WARNING (threshold={threshold}, {reason})"
            )
            return "WARNING", {
                "rule_level":  rule_level,
                "rule_score":  rule_score,
                "fl_score":    round(fl_score, 4),
                "combined":    round(fl_score, 4),
                "override":    reason,
            }

    combined   = round(rule_score * RULE_WEIGHT + fl_score * FL_WEIGHT, 4)

    # Map combined score to level
    final_level = "NORMAL"
    for threshold, level in COMBINED_THRESHOLDS:
        if combined >= threshold:
            final_level = level
            break

    # Escalation-only guarantee: the FL layer can RAISE a rule level but never
    # lower it. The blend used to drag a rule WARNING down to NORMAL whenever
    # the zone model scored the reading as unremarkable — that is suppression,
    # explicitly out of scope. Rules represent safety standards; FL only adds.
    if SEVERITY_ORDER.get(final_level, 0) < SEVERITY_ORDER.get(rule_level, 0):
        final_level = rule_level

    diag = {
        "rule_level":  rule_level,
        "rule_score":  rule_score,
        "fl_score":    round(fl_score, 4),
        "combined":    combined,
        "rule_weight": RULE_WEIGHT,
        "fl_weight":   FL_WEIGHT,
    }

    if final_level != rule_level:
        logger.info(
            f"[{room_id or '?'}] Precedence engine: "
            f"{rule_level} → {final_level}  "
            f"(rule={rule_score:.2f}, fl={fl_score:.2f}, combined={combined:.2f})"
        )

    return final_level, diag
