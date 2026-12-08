from generate_l7_spiral import build_perfect_l7_spiral

maze = build_perfect_l7_spiral()

hunters = [
    # 4 x OUTER PATROL
    {"id": 0, "role": "OUTER_PATROL", "start": (1, 3), "route": [(1, 3), (37, 3), (37, 19), (1, 19)]},
    {"id": 1, "role": "OUTER_PATROL", "start": (37, 35), "route": [(37, 35), (1, 35), (1, 19), (37, 19)]},
    {"id": 2, "role": "OUTER_PATROL", "start": (3, 37), "route": [(3, 37), (3, 1), (19, 1), (19, 37)]},
    {"id": 3, "role": "OUTER_PATROL", "start": (35, 1), "route": [(35, 1), (35, 37), (19, 37), (19, 1)]},
    
    # 3 x MIDDLE PATROL
    {"id": 4, "role": "MIDDLE_PATROL", "start": (5, 5), "route": [(5, 5), (33, 5), (33, 33), (5, 33)]},
    {"id": 5, "role": "MIDDLE_PATROL", "start": (33, 33), "route": [(33, 33), (5, 33), (5, 5), (33, 5)]},
    {"id": 6, "role": "MIDDLE_PATROL", "start": (9, 29), "route": [(9, 29), (29, 29), (29, 9), (9, 9)]},
    
    # 2 x INNER PATROL
    {"id": 7, "role": "INNER_PATROL", "start": (13, 13), "route": [(13, 13), (25, 13), (25, 25), (13, 25)]},
    {"id": 8, "role": "INNER_PATROL", "start": (25, 25), "route": [(25, 25), (13, 25), (13, 13), (25, 13)]},
    
    # 1 x ROAMING
    {"id": 9, "role": "ROAMING", "start": (17, 17), "route": [(17, 17), (21, 17), (21, 21), (17, 21)]}
]

print("Validating Hunter positions & patrol routes:")
all_ok = True
for h in hunters:
    sx, sy = h["start"]
    cell = maze[sy][sx]
    if cell == '#':
        print(f"[X] Hunter {h['id']} start ({sx}, {sy}) is WALL!")
        all_ok = False
    else:
        print(f"[OK] Hunter {h['id']} start ({sx}, {sy}) is walkable ('{cell}')")
        
    for wx, wy in h["route"]:
        rcell = maze[wy][wx]
        if rcell == '#':
            print(f"  [X] Waypoint ({wx}, {wy}) is WALL!")
            all_ok = False

if all_ok:
    print("\nALL 10 HUNTERS INITIALIZE ON WALKABLE CELLS AND VALID PATROL ROUTES!")
