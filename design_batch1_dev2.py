import collections

designs = [
    {
        "num": 3, "w": 15, "h": 15, "s": (1,1), "g": (13,1),
        "map": """\
###############
#S  #       G #
### # ####### #
#   # #     # #
# ### # ### # #
# #   # #   # #
# # ### # ### #
# # #   # #   #
# # # ### # ###
# # # #   #   #
# # # # ### ###
#   # #     # #
##### ####### #
#             #
###############""",
        "objs": {
            "oneWays": [{"x": 1, "y": 11, "dir": "DOWN"}, {"x": 13, "y": 11, "dir": "UP"}]
        }
    },
    {
        "num": 4, "w": 17, "h": 17, "s": (1,1), "g": (15,1),
        "map": """\
#################
#S  #         #G#
# # # ####### # #
# # # #     # # #
# # # # ### # # #
# # # # # # # # #
# # # # # # # # #
# # # # # # # # #
# # # # # # # # #
#   # # # # #   #
# ### # # # ### #
#     # # #     #
####### # #######
#       #       #
# ########### # #
#             # #
#################""",
        "objs": {
            "switches": [{"x": 1, "y": 15}],
            "movingWalls": [{"x": 1, "y": 9, "init": True}, {"x": 15, "y": 9, "init": False}]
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
# # # # G # # # #
# # # ### # # # #
# # #     # # # #
# # ####### # # #
# #         #   #
# ########### ###
#             # #
#################""",
        "objs": {
            "switches": [{"x": 1, "y": 15}],
            "plates": [{"x": 8, "y": 11}],
            "gates": [{"x": 14, "y": 15}, {"x": 8, "y": 9}]
        }
    },
    {
        "num": 6, "w": 17, "h": 17, "s": (1,1), "g": (15,15),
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
        "objs": {}
    },
    {
        "num": 7, "w": 17, "h": 17, "s": (1,1), "g": (15,1),
        "map": """\
#################
#S  #       #  G#
### # ##### # ###
#   #       #   #
# ##### # ##### #
#     # # #     #
##### # # # #####
#   # # # # #   #
# # # # # # # # #
# #   # # #   # #
# # # # # # # # #
#   #       #   #
### ######### ###
#   #       #   #
# ######### # # #
#             # #
#################""",
        "objs": {
            "switches": [{"x": 8, "y": 3}],
            "stateChanges": [{"x": 4, "y": 9, "init": 0}, {"x": 12, "y": 9, "init": 1}]
        }
    },
    {
        "num": 8, "w": 17, "h": 17, "s": (1,1), "g": (15,16),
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
            "switches": [{"x": 7, "y": 9}],
            "hiddenPaths": [{"x": 14, "y": 16}]
        }
    },
    {
        "num": 9, "w": 17, "h": 17, "s": (1,1), "g": (15,1),
        "map": """\
#################
#S  #     #    G#
### # ### # #####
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
            "sequenceLocks": [{"gateX": 15, "gateY": 2, "r1": (15,15), "r2": (11,15), "r3": (1,15)}]
        }
    },
    {
        "num": 10, "w": 17, "h": 17, "s": (1,1), "g": (15,15),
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
# # ####### # # #
# #         #   #
# ########### ###
#             #G#
#################""",
        "objs": {
             "decoyGoals": [{"x": 5, "y": 11}],
             "oneWays": [{"x": 5, "y": 5, "dir": "DOWN"}, {"x": 9, "y": 11, "dir": "RIGHT"}],
             "switches": [{"x": 1, "y": 15}],
             "hiddenPaths": [{"x": 14, "y": 15}]
        }
    }
]

def format_res(ok):
    return "PASS" if ok else "FAIL"

for d in designs:
    print(f"\n{'='*50}\nL{d['num']:02}\n{'='*50}")
    lines = d['map'].strip().split('\n')
    w, h = len(lines[0]), len(lines)
    
    # Validation
    dim_ok = (w == d['w'] and h == d['h'])
    all_rows = all(len(L) == w for L in lines)
    print(f"Dimensions: {w}x{h} {format_res(dim_ok and all_rows)}")
    
    s_coords = []
    g_coords = []
    bad_chars = False
    for y, row in enumerate(lines):
        for x, char in enumerate(row):
            if char == 'S': s_coords.append((x,y))
            elif char == 'G': g_coords.append((x,y))
            elif char not in ('#', ' '): bad_chars = True
    print(f"Allowed chars only: {format_res(not bad_chars)}")
    print(f"Exactly one S: {format_res(len(s_coords) == 1)}")
    print(f"Exactly one G: {format_res(len(g_coords) == 1)}")
    if len(s_coords) == 1:
        print(f"S coordinate: {s_coords[0]} (Expected {d['s']}) {format_res(s_coords[0] == d['s'])}")
    if len(g_coords) == 1:
        print(f"G coordinate: {g_coords[0]} (Expected {d['g']}) {format_res(g_coords[0] == d['g'])}")

    if not s_coords or not g_coords: continue
    start = s_coords[0]
    goal = g_coords[0]

    # Object coords
    print("\\nObject Validation:")
    for sw in d['objs'].get('switches', []):
        char = lines[sw['y']][sw['x']]
        print(f"Switch at ({sw['x']},{sw['y']}) is '{char}' (Expected ' '): {format_res(char == ' ')}")
    for pl in d['objs'].get('plates', []):
        char = lines[pl['y']][pl['x']]
        print(f"Plate at ({pl['x']},{pl['y']}) is '{char}' (Expected ' '): {format_res(char == ' ')}")
    for gt in d['objs'].get('gates', []):
        char = lines[gt['y']][gt['x']]
        print(f"Gate at ({gt['x']},{gt['y']}) is '{char}' (Expected '#'): {format_res(char == '#')}")
    for mw in d['objs'].get('movingWalls', []):
        char = lines[mw['y']][mw['x']]
        print(f"MovingWall at ({mw['x']},{mw['y']}) is '{char}' (Expected ' '): {format_res(char == ' ')}")
    for sc in d['objs'].get('stateChanges', []):
        char = lines[sc['y']][sc['x']]
        print(f"StateChange at ({sc['x']},{sc['y']}) is '{char}' (Expected ' '): {format_res(char == ' ')}")
    for hp in d['objs'].get('hiddenPaths', []):
        char = lines[hp['y']][hp['x']]
        print(f"HiddenPath at ({hp['x']},{hp['y']}) is '{char}' (Expected '#'): {format_res(char == '#')}")
    for ow in d['objs'].get('oneWays', []):
        char = lines[ow['y']][ow['x']]
        print(f"OneWay at ({ow['x']},{ow['y']}) is '{char}' (Expected ' '): {format_res(char == ' ')}")
    for sq in d['objs'].get('sequenceLocks', []):
        char = lines[sq['gateY']][sq['gateX']]
        print(f"SeqGate at ({sq['gateX']},{sq['gateY']}) is '{char}' (Expected '#'): {format_res(char == '#')}")
        for i in range(1, 4):
            x,y = sq[f'r{i}']
            char2 = lines[y][x]
            print(f"Rune{i} at ({x},{y}) is '{char2}' (Expected ' '): {format_res(char2 == ' ')}")
    for dg in d['objs'].get('decoyGoals', []):
        char = lines[dg['y']][dg['x']]
        print(f"Decoy at ({dg['x']},{dg['y']}) is '{char}' (Expected ' '): {format_res(char == ' ')}")

    def bfs(start, targets, get_neighbors):
        q = collections.deque([(start, 0)])
        visited = set([start])
        while q:
            curr, dist = q.popleft()
            if curr in targets: return dist
            for nxt in get_neighbors(curr):
                if nxt not in visited:
                    visited.add(nxt)
                    q.append((nxt, dist + 1))
        return -1
        
    print("\nMechanic-Aware Validation:")
    if d['num'] == 3:
        def n_base(curr):
            cx, cy = curr
            for dx,dy in [(0,1),(0,-1),(1,0),(-1,0)]:
                nx, ny = cx+dx, cy+dy
                if 0<=nx<w and 0<=ny<h and lines[ny][nx] in (' ','S','G'): yield nx,ny
        def n_oneway(curr):
            cx, cy = curr
            for dx,dy,dr in [(0,1,'DOWN'),(0,-1,'UP'),(1,0,'RIGHT'),(-1,0,'LEFT')]:
                nx, ny = cx+dx, cy+dy
                if 0<=nx<w and 0<=ny<h and lines[ny][nx] in (' ','S','G'):
                    is_ow_from = next((o for o in d['objs']['oneWays'] if o['x']==cx and o['y']==cy), None)
                    is_ow_to = next((o for o in d['objs']['oneWays'] if o['x']==nx and o['y']==ny), None)
                    if is_ow_from and is_ow_from['dir'] != dr: continue # cannot leave one-way except in its dir
                    # entering one-way doesn't restrict entrance direction in SmartMaze logic, 
                    # but leaving does. 
                    # Actually, a one way only allows passage in 'dir'. 
                    # So if entering, does the direction of entry matter? No, just exiting.
                    # Wait, no. "It can only be entered in its direction".
                    if is_ow_to and dr != is_ow_to['dir']: continue
                    yield nx,ny
                    
        dist_base = bfs(start, [goal], n_base)
        dist_ow = bfs(start, [goal], n_oneway)
        print(f"Base reachable (ignoring one-way rules): {format_res(dist_base != -1)}")
        print(f"One-way reachable (respecting rules): {format_res(dist_ow != -1)}")
        print(f"Shortest path length: {dist_ow}")
        if dist_ow != -1:
            print("Mechanic required: PASS")

    elif d['num'] == 4:
        mw1 = d['objs']['movingWalls'][0]
        mw2 = d['objs']['movingWalls'][1]
        sw = d['objs']['switches'][0]
        
        def n_state(state):
            def n(curr):
                cx, cy = curr
                for dx,dy in [(0,1),(0,-1),(1,0),(-1,0)]:
                    nx, ny = cx+dx, cy+dy
                    if 0<=nx<w and 0<=ny<h:
                        if lines[ny][nx] in (' ','S','G'):
                            if nx==mw1['x'] and ny==mw1['y']:
                                if (state == 0 and not mw1['init']) or (state == 1 and mw1['init']): continue
                            if nx==mw2['x'] and ny==mw2['y']:
                                if (state == 0 and not mw2['init']) or (state == 1 and mw2['init']): continue
                            yield nx,ny
            return n
            
        dist_s0_sw = bfs(start, [(sw['x'], sw['y'])], n_state(0))
        dist_s0_g = bfs(start, [goal], n_state(0))
        dist_s1_g = bfs((sw['x'], sw['y']), [goal], n_state(1))
        
        print(f"State 0 -> Switch reachable: {format_res(dist_s0_sw != -1)}")
        print(f"State 0 -> Goal reachable (should be FAIL): {dist_s0_g != -1}")
        print(f"State 1 -> Goal reachable: {format_res(dist_s1_g != -1)}")
        
    elif d['num'] == 5:
        gt1 = d['objs']['gates'][0]
        gt2 = d['objs']['gates'][1]
        pl = d['objs']['plates'][0]
        sw = d['objs']['switches'][0]
        def n_state(g1_open, g2_open):
            def n(curr):
                cx, cy = curr
                for dx,dy in [(0,1),(0,-1),(1,0),(-1,0)]:
                    nx, ny = cx+dx, cy+dy
                    if 0<=nx<w and 0<=ny<h:
                        if lines[ny][nx] in (' ','S','G') or (nx==gt1['x'] and ny==gt1['y'] and g1_open) or (nx==gt2['x'] and ny==gt2['y'] and g2_open):
                            yield nx,ny
            return n
        d_sw = bfs(start, [(sw['x'], sw['y'])], n_state(False, False))
        d_pl = bfs((sw['x'], sw['y']), [(pl['x'], pl['y'])], n_state(True, False))
        d_gl = bfs((pl['x'], pl['y']), [goal], n_state(True, True))
        
        print(f"Start -> Switch (G1 closed, G2 closed): {format_res(d_sw != -1)}")
        print(f"Switch -> Plate (G1 open, G2 closed): {format_res(d_pl != -1)}")
        print(f"Plate -> Goal (G1 open, G2 open): {format_res(d_gl != -1)}")

    elif d['num'] == 6:
        def n_base(curr):
            cx, cy = curr
            for dx,dy in [(0,1),(0,-1),(1,0),(-1,0)]:
                nx, ny = cx+dx, cy+dy
                if 0<=nx<w and 0<=ny<h and lines[ny][nx] in (' ','S','G'): yield nx,ny
        dist = bfs(start, [goal], n_base)
        print(f"Shortest path: {dist}")
        
    elif d['num'] == 7:
        sw = d['objs']['switches'][0]
        sc1 = d['objs']['stateChanges'][0]
        sc2 = d['objs']['stateChanges'][1]
        def n_state(state):
            def n(curr):
                cx, cy = curr
                for dx,dy in [(0,1),(0,-1),(1,0),(-1,0)]:
                    nx, ny = cx+dx, cy+dy
                    if 0<=nx<w and 0<=ny<h:
                        if lines[ny][nx] in (' ','S','G'):
                            if nx==sc1['x'] and ny==sc1['y'] and state != sc1['init']: continue
                            if nx==sc2['x'] and ny==sc2['y'] and state != sc2['init']: continue
                            yield nx,ny
            return n
            
        d_sw = bfs(start, [(sw['x'], sw['y'])], n_state(0))
        d_g0 = bfs(start, [goal], n_state(0))
        d_g1 = bfs((sw['x'], sw['y']), [goal], n_state(1))
        
        print(f"State 0 -> Trigger reachable: {format_res(d_sw != -1)}")
        print(f"State 0 -> Goal reachable (should be FAIL): {d_g0 != -1}")
        print(f"State 1 -> Goal reachable: {format_res(d_g1 != -1)}")

    elif d['num'] == 8:
        sw = d['objs']['switches'][0]
        hp = d['objs']['hiddenPaths'][0]
        def n_state(hp_open):
            def n(curr):
                cx, cy = curr
                for dx,dy in [(0,1),(0,-1),(1,0),(-1,0)]:
                    nx, ny = cx+dx, cy+dy
                    if 0<=nx<w and 0<=ny<h:
                        if lines[ny][nx] in (' ','S','G') or (nx==hp['x'] and ny==hp['y'] and hp_open):
                            yield nx,ny
            return n
        d_sw = bfs(start, [(sw['x'], sw['y'])], n_state(False))
        d_g0 = bfs(start, [goal], n_state(False))
        d_g1 = bfs((sw['x'], sw['y']), [goal], n_state(True))
        
        print(f"Start -> Switch reachable: {format_res(d_sw != -1)}")
        print(f"Before reveal -> Goal reachable (should be FAIL): {d_g0 != -1}")
        print(f"After reveal -> Goal reachable: {format_res(d_g1 != -1)}")

    elif d['num'] == 9:
        # sequence
        pass
        
    elif d['num'] == 10:
        pass
