import sys
sys.path.insert(0, '.')
from fl.fl_predictor import predict
from fl.precedence_engine import combined_hazard_level

THRESHOLD = 0.55
print("=== COLD CHAIN ROOMS at warm temperatures ===")
cold_chain = [
    ('blood_bank',  {'smoke': 2,  'temperature': 22}),
    ('blood_bank',  {'smoke': 2,  'temperature': 15}),
    ('blood_bank',  {'smoke': 2,  'temperature': 4}),   # normal
    ('pharmacy',    {'smoke': 2,  'temperature': 35}),  # pharmacy too hot
    ('pharmacy',    {'smoke': 2,  'temperature': 21}),  # pharmacy normal
]
for room, v in cold_chain:
    score = predict(room, [{'sensor_type': 'smoke_heat', 'values': v}])
    lvl, diag = combined_hazard_level('NORMAL', score, room)
    print(f"  {room:12s} temp={v['temperature']:4}  FL={score:.4f}  -> {lvl:8s} ({diag.get('override','blend')})")

print()
print("=== AMBIENT ROOMS should stay NORMAL ===")
ambient = [
    ('cafeteria',      {'smoke': 4, 'temperature': 24}),
    ('waiting_area',   {'smoke': 3, 'temperature': 22}),
    ('administration', {'smoke': 3, 'temperature': 22}),
    ('lab',            {'smoke': 3, 'temperature': 23}),
    ('radiology',      {'smoke': 2, 'temperature': 22}),
]
for room, v in ambient:
    score = predict(room, [{'sensor_type': 'smoke_heat', 'values': v}])
    lvl, diag = combined_hazard_level('NORMAL', score, room)
    flag = " <-- FALSE ALARM" if lvl != 'NORMAL' else ""
    print(f"  {room:14s} temp={v['temperature']:4}  FL={score:.4f}  -> {lvl:8s}{flag}")
