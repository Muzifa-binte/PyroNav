"""Verify FL edge cases: zone-routed inference + silent-anomaly escalation."""
import sys
sys.path.insert(0, ".")

from fl.fl_predictor import predict
from fl.precedence_engine import combined_hazard_level


def scenario(name, room, vals, rule_level):
    fl = predict(room, [{'sensor_type': 'smoke_heat', 'values': vals}])
    lvl, diag = combined_hazard_level(rule_level, fl, room)
    ovr = diag.get("override", "blend")
    print(f"{name:38s} FL={fl:6.4f}  rules={rule_level:9s} -> {lvl:9s} ({ovr})")


print("=== SILENT ANOMALY (rules NORMAL, FL should escalate) ===")
scenario("BB 22C (was miss #1)", "blood_bank", {"smoke": 5, "temperature": 22}, "NORMAL")
scenario("BB 30C", "blood_bank", {"smoke": 5, "temperature": 30}, "NORMAL")
scenario("BB 8C (true normal)", "blood_bank", {"smoke": 5, "temperature": 8}, "NORMAL")
scenario("Pharmacy smoke 45 (was miss #2)", "pharmacy", {"smoke": 45, "temperature": 20}, "NORMAL")
scenario("Pharmacy smoke 5 (normal)", "pharmacy", {"smoke": 5, "temperature": 20}, "NORMAL")
scenario("Lab temp 35", "lab", {"smoke": 3, "temperature": 35}, "NORMAL")
print()
print("=== ESCALATION BLEND ===")
scenario("OT smoke55/temp44", "operation_theater", {"smoke": 55, "temperature": 44}, "HIGH_RISK")
scenario("OT smoke10/temp38 (normal-ish)", "operation_theater", {"smoke": 10, "temperature": 38}, "NORMAL")
scenario("GenWard smoke52/temp28", "general_ward", {"smoke": 52, "temperature": 28}, "WARNING")
print()
print("=== HARD CONSTRAINT (rules CRITICAL) ===")
scenario("ICU smoke100/temp75", "icu", {"smoke": 100, "temperature": 75}, "CRITICAL")
scenario("ICU post-drop smoke95/temp30", "icu", {"smoke": 95, "temperature": 30}, "HIGH_RISK")
print()
print("=== UNASSIGNED ROOM (global fallback) ===")
scenario("reception smoke30/temp30", "reception", {"smoke": 30, "temperature": 30}, "NORMAL")
