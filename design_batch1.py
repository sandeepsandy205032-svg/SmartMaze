import collections

designs = [
    {
        "num": 3, "name": "The Divided Path", "w": 15, "h": 15,
        "s": (1,1), "g": (13,1),
        "map": """\
###############
#S  #     #  G#
### # ### # ###
#   #   # #   #
# ##### # ### #
#   # #   #   #
### # # ### ###
#   # #     # #
# ### ####### #
#     #     # #
# ##### ### # #
#       #   # #
######### ### #
#             #
###############""",
        "objects": {
            "oneWays": [{"x": 5, "y": 5}, {"x": 9, "y": 5}]
        }
    },
    {
        "num": 4, "name": "The Shifting Hall", "w": 17, "h": 17,
        "s": (1,1), "g": (15,1),
        "map": """\
#################
#S      #      G#
# ##### # ##### #
# #   # # #   # #
# # # # # # # # #
# # #   #   # # #
# # ######### # #
# #           # #
# ############# #
#       #       #
####### # #######
#     # #       #
# ### # # ##### #
# #   # # #   # #
# # ### # # ### #
# #     # #     #
#################""",
        "objects": {
            "switches": [{"x": 6, "y": 15}],
            "movingWalls": [{"x": 7, "y": 4, "initialStateRetracted": True}, {"x": 9, "y": 4, "initialStateRetracted": False}]
        }
    },
    {
        "num": 5, "name": "The Sunken Sanctuary", "w": 17, "h": 17,
        "s": (1,1), "g": (9,9),
        "map": """\
#################
#S  #     #     #
### # ### # ### #
#   #   # #   # #
# ##### # ### # #
# #     #     # #
# # ######### # #
# # #       # # #
# # # ##### # # #
# # # #   # # # #
# # # ### # # # #
# # #     # # # #
# # ####### # # #
# #         #   #
# ########### ###
#               #
#################""",
        "objects": {
            "switches": [{"x": 1, "y": 15}],
            "plates": [{"x": 8, "y": 10}],
            "gates": [{"x": 13, "y": 15}, {"x": 8, "y": 9}]
        }
    },
    {
        "num": 6, "name": "Chamber of Antiquity", "w": 17, "h": 17,
        "s": (1,1), "g": (15,15),
        "map": """\
#################
#S  #     #     #
### # ### # ### #
#   #   # #   # #
# ##### # ### # #
#     # #     # #
##### # ####### #
#   # #         #
# # # ######### #
# # #         # #
# # ######### # #
# #           # #
# ############# #
#               #
############### #
#              G#
#################""",
        "objects": {}
    },
    {
        "num": 7, "name": "The Reversing Gallery", "w": 17, "h": 17,
        "s": (1,1), "g": (15,15),
        "map": """\
#################
#S  #     #     #
### # ### # ### #
#   #   # #   # #
# ##### # ### # #
# #     #     # #
# # ### # ### # #
# #   # #   # # #
# # ### # ### # #
# #   # #   # # #
# ### # # ### # #
#   # # # #   # #
### # # # # ### #
#   # # # #   # #
# ### # # ### # #
#     # #      G#
#################""",
        "objects": {
            "switches": [{"x": 8, "y": 15}],
            "stateChanges": [{"x": 6, "y": 5}, {"x": 10, "y": 5}]
        }
    },
    {
        "num": 8, "name": "The Veiled Passage", "w": 17, "h": 17,
        "s": (1,1), "g": (13,15),
        "map": """\
#################
#S  #           #
### # ######### #
#   #         # #
# ########### # #
#           # # #
########### # # #
#           # # #
# ########### # #
# #           # #
# # ######### # #
# # #       # # #
# # # ##### # # #
# # # #   # # # #
# #   # # # # # #
# ##### ### # ###
#             #G#
#################""",
        "objects": {
            "switches": [{"x": 6, "y": 14}],
            "hiddenPaths": [{"x": 10, "y": 14}]
        }
    },
    {
        "num": 9, "name": "The Three Seals", "w": 17, "h": 17,
        "s": (1,1), "g": (15,1),
        "map": """\
#################
#S  #     #    G#
### # ### # ### #
#   #   # #   # #
# ##### # ### # #
#     #     # # #
##### ##### # # #
#   # #     # # #
# # # # ##### # #
# # # #       # #
# # # ####### # #
# #         # # #
# ########### # #
#             # #
############### #
#               #
#################""",
        "objects": {
            "sequenceLocks": [{"gateX": 15, "gateY": 2, "r1": (15,15), "r2": (1,7), "r3": (7,7)}]
        }
    },
    {
        "num": 10, "name": "The False Exit", "w": 17, "h": 17,
        "s": (1,1), "g": (1,15),
        "map": """\
#################
#S  #           #
### # ######### #
#   # #       # #
# ### # ##### # #
# #   # #   # # #
# # ### # # # # #
# # #   # # # # #
# # # ### # # # #
# # # #   # # # #
# # # # ### # # #
# # # # # # # # #
# # # # ### # # #
# # # #       # #
# # # ######### #
#G#             #
#################""",
        "objects": {
             "decoyGoals": [{"x": 9, "y": 11}],
             "oneWays": [{"x": 7, "y": 3}]
        }
    }
]

def bfs(lines, start, target, blocking):
    w, h = len(lines[0]), len(lines)
    q = collections.deque([(start, 0)])
    visited = set([start])
    while q:
        (cx, cy), dist = q.popleft()
        if (cx, cy) == target: return dist
        for dx, dy in [(0,1),(0,-1),(1,0),(-1,0)]:
            nx, ny = cx+dx, cy+dy
            if 0 <= nx < w and 0 <= ny < h:
                if lines[ny][nx] in (' ', 'S', 'G') and (nx, ny) not in blocking:
                    if (nx, ny) not in visited:
                        visited.add((nx, ny))
                        q.append(((nx, ny), dist + 1))
    return -1

for d in designs:
    print(f"--- L{d['num']:02} ---")
    lines = [L for L in d['map'].strip().split('\n')]
    w, h = len(lines[0]), len(lines)
    
    print(f"Dimensions: {w}x{len(lines)} (Expected {d['w']}x{d['h']})")
    
    # Coordinates check
    objs = d['objects']
    
    for sw in objs.get('switches', []):
        char = lines[sw['y']][sw['x']]
        print(f"Switch at ({sw['x']},{sw['y']}) is '{char}' (Should be ' ')")
    
    for o in objs.get('plates', []):
        char = lines[o['y']][o['x']]
        print(f"Plate at ({o['x']},{o['y']}) is '{char}' (Should be ' ')")
        
    for o in objs.get('gates', []):
        char = lines[o['y']][o['x']]
        print(f"Gate at ({o['x']},{o['y']}) is '{char}' (Should be '#')")
        
    for o in objs.get('movingWalls', []):
        char = lines[o['y']][o['x']]
        print(f"MovingWall at ({o['x']},{o['y']}) is '{char}' (Should be ' ')")
        
    for o in objs.get('stateChanges', []):
        char = lines[o['y']][o['x']]
        print(f"StateChange at ({o['x']},{o['y']}) is '{char}' (Should be ' ')")
        
    for o in objs.get('hiddenPaths', []):
        char = lines[o['y']][o['x']]
        print(f"HiddenPath at ({o['x']},{o['y']}) is '{char}' (Should be '#')")
        
    for o in objs.get('sequenceLocks', []):
        char = lines[o['gateY']][o['gateX']]
        print(f"SeqGate at ({o['gateX']},{o['gateY']}) is '{char}' (Should be '#')")
        for i in range(1, 4):
            x,y = o[f'r{i}']
            char2 = lines[y][x]
            print(f"Rune{i} at ({x},{y}) is '{char2}' (Should be ' ')")

    # Bypass check (all gates, sequence gates, un-retracted walls blocking)
    block = set()
    for o in objs.get('gates', []): block.add((o['x'], o['y']))
    for o in objs.get('sequenceLocks', []): block.add((o['gateX'], o['gateY']))
    for o in objs.get('movingWalls', []): 
        if not o.get('initialStateRetracted'): block.add((o['x'], o['y']))
    # For one-ways, we treat them as blocking in reverse. A simple BFS without directionality will just treat them as open. 
    # To test bypass of one-ways, if we block them, does it still reach goal?
    # Actually, bypass means: can they reach without solving the puzzle?
    
    bp = bfs(lines, d['s'], d['g'], block)
    print(f"Bypass (Mechanics blocked): {bp != -1}")
