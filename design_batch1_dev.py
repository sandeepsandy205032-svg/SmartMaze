import collections

designs = [
    {
        "num": 3, "w": 15, "h": 15, "s": (1,1), "g": (13,1),
        "map": """\
###############
#S#       #  G#
# # ##### # ###
# # #   # #   #
# # # # # # # #
# # # # # # # #
#   # #   #   #
##### ####### #
#   # #       #
# # # # ##### #
# #   # #   # #
# ##### # ### #
#       #     #
############# #
###############""",
        "objs": {
            "oneWays": [{"x": 5, "y": 5}, {"x": 9, "y": 5}]
        }
    },
    {
        "num": 5, "w": 17, "h": 17, "s": (1,1), "g": (9,9),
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
        "objs": {
            "switches": [{"x": 1, "y": 15}],
            "plates": [{"x": 8, "y": 11}],
            "gates": [{"x": 13, "y": 15}, {"x": 8, "y": 9}]
        }
    },
    {
        "num": 7, "w": 17, "h": 17, "s": (1,1), "g": (15,15),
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
#     #   #    G#
#################""",
        "objs": {
            "switches": [{"x": 8, "y": 15}],
            "stateChanges": [{"x": 6, "y": 5}, {"x": 10, "y": 5}]
        }
    },
    {
        "num": 8, "w": 17, "h": 17, "s": (1,1), "g": (13,15),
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
        "objs": {
            "switches": [{"x": 6, "y": 14}],
            "hiddenPaths": [{"x": 10, "y": 14}]
        }
    },
    {
        "num": 9, "w": 17, "h": 17, "s": (1,1), "g": (15,1),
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
        "objs": {
            "sequenceLocks": [{"gateX": 15, "gateY": 2, "r1": (15,15), "r2": (1,7), "r3": (7,7)}]
        }
    },
    {
        "num": 10, "w": 17, "h": 17, "s": (1,1), "g": (1,15),
        "map": """\
#################
#S  #     #  G  #
### # ### # ### #
#   # #   #   # #
# ### # ##### # #
#   # # #   # # #
### # # # # # # #
#   # # # # # # #
# ### # # # # # #
#   # # # # # # #
### # # # # # # #
#   # # # # # # #
# ### # # ### # #
#     # #     # #
####### ####### #
#               #
#################""",
        "objs": {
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
    lines = d['map'].strip().split('\n')
    print(f"--- L{d['num']:02} ---")
    if len(lines) != d['h']:
        print(f"BAD HEIGHT: {len(lines)}")
    if any(len(L) != d['w'] for L in lines):
        print(f"BAD WIDTH")
        
    block = set()
    for o in d['objs'].get('gates', []): block.add((o['x'], o['y']))
    for o in d['objs'].get('sequenceLocks', []): block.add((o['gateX'], o['gateY']))

    dist_base = bfs(lines, d['s'], d['g'], set())
    dist_block = bfs(lines, d['s'], d['g'], block)
    print(f"Base Dist: {dist_base}")
    print(f"Bypass (Mechanics blocked): {'True' if dist_block != -1 else 'False'}")
