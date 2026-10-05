import collections

def validate_maze(level_num, name, expected_w, expected_h, maze_str, s_coord, g_coord, objects):
    lines = [L for L in maze_str.strip().split('\n')]
    if len(lines) != expected_h or any(len(row) != expected_w for row in lines):
        return f"FAIL: Dimensions. Expected {expected_w}x{expected_h}, got {len(lines[0]) if lines else 0}x{len(lines)}"
        
    s_count = sum(row.count('S') for row in lines)
    g_count = sum(row.count('G') for row in lines)
    if s_count != 1: return f"FAIL: {s_count} Starts"
    if g_count != 1: return f"FAIL: {g_count} Goals"
    
    if lines[s_coord[1]][s_coord[0]] != 'S': return "FAIL: S coord mismatch"
    if lines[g_coord[1]][g_coord[0]] != 'G': return "FAIL: G coord mismatch"
    
    # Bypass Test (DFS without mechanics)
    def can_reach(start, target, blocking_mechanics):
        q = collections.deque([start])
        visited = set([start])
        while q:
            cx, cy = q.popleft()
            if (cx, cy) == target: return True
            for dx, dy in [(0,1),(0,-1),(1,0),(-1,0)]:
                nx, ny = cx+dx, cy+dy
                if 0 <= nx < expected_w and 0 <= ny < expected_h:
                    if lines[ny][nx] in (' ', 'S', 'G') and (nx, ny) not in blocking_mechanics:
                        if (nx, ny) not in visited:
                            visited.add((nx, ny))
                            q.append((nx, ny))
        return False

    blocking = set()
    if 'gates' in objects:
        for g in objects['gates']: blocking.add((g['x'], g['y']))
    if 'movingWalls' in objects:
        for m in objects['movingWalls']: blocking.add((m['x'], m['y']))
    if 'stateChanges' in objects:
        pass # state walls can be complex, assume blocking if state=0 initially maybe?
    if 'sequenceLocks' in objects:
        for s in objects['sequenceLocks']:
            blocking.add((s['gateX'], s['gateY'])) # Assuming sequence lock is tied to a gate!
    
    # Bypass test: Can we reach G without passing through the blocking mechanics?
    can_bypass = can_reach(s_coord, g_coord, blocking)
    
    return f"OK (Bypass Possible? {can_bypass})"

# ---------------------------------------------------------
# DESIGNS
# ---------------------------------------------------------

designs = []

# L03 - The Divided Path (15x15)
designs.append({
    "num": 3, "name": "The Divided Path", "w": 15, "h": 15,
    "map": """\
###############
#S  #       #G#
### # ##### # #
#   # #   # # #
# ### # # # # #
# #   # # # # #
# # ### # # # #
# # #   # # # #
# # # ### # # #
# # # #   # # #
# # # # ### # #
# #   #     # #
# ########### #
#             #
###############""",
    "s": (1,1), "g": (13,1),
    "objects": {
        "oneWays": [
            {"x": 13, "y": 13, "dir": "UP"},
            {"x": 1, "y": 13, "dir": "RIGHT"}
        ]
    }
})

for d in designs:
    res = validate_maze(d['num'], d['name'], d['w'], d['h'], d['map'], d['s'], d['g'], d['objects'])
    print(f"L{d['num']:02} - {d['name']}: {res}")

