import collections

designs = [
    {
        "num": 3, "w": 15, "h": 15, "s": (1,1), "g": (13,1),
        "map": """\
###############
#S  # # #    G#
# # # # # ### #
# # # # # # # #
# ### # ### # #
# #   #   # # #
# # ##### # # #
# #       # # #
# ####### # # #
#         # # #
# ######### # #
#           # #
# ########### #
#             #
###############""",
        "objs": {
            "oneWays": [{"x": 1, "y": 5, "dir": "DOWN"}, {"x": 13, "y": 5, "dir": "UP"}]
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
# # # # #G# # # #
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
#       T     # #
#################""",
        "objs": {
            "switches": [{"x": 8, "y": 15}],
            "stateChanges": [{"x": 4, "y": 9, "init": 0}, {"x": 12, "y": 9, "init": 1}]
        }
    },
    {
        "num": 8, "w": 17, "h": 17, "s": (1,1), "g": (15,15),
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
# #   #   # # # #
# ##### ### # ###
#             #G#
#################""",
        "objs": {
            "switches": [{"x": 7, "y": 9}],
            "hiddenPaths": [{"x": 14, "y": 15}]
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

with open("validation_results.txt", "w") as out:
    for d in designs:
        out.write(f"\n{'='*50}\nL{d['num']:02}\n{'='*50}\n")
        lines = d['map'].strip().split('\n')
        w, h = len(lines[0]), len(lines)
        
        dim_ok = (w == d['w'] and h == d['h'])
        all_rows = all(len(L) == w for L in lines)
        out.write(f"Dimensions: {w}x{h} {format_res(dim_ok and all_rows)}\n")
        
        s_coords = []
        g_coords = []
        bad_chars = False
        for y, row in enumerate(lines):
            for x, char in enumerate(row):
                if char == 'S': s_coords.append((x,y))
                elif char == 'G': g_coords.append((x,y))
                elif char not in ('#', ' ', 'T'): bad_chars = True
        
        out.write(f"Allowed chars only: {format_res(not bad_chars)}\n")
        out.write(f"Exactly one S: {format_res(len(s_coords) == 1)}\n")
        out.write(f"Exactly one G: {format_res(len(g_coords) == 1)}\n")
        if len(s_coords) == 1:
            out.write(f"S coordinate: {s_coords[0]} {format_res(s_coords[0] == d['s'])}\n")
        if len(g_coords) == 1:
            out.write(f"G coordinate: {g_coords[0]} {format_res(g_coords[0] == d['g'])}\n")

        if not s_coords or not g_coords: continue
        start = s_coords[0]
        goal = g_coords[0]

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

        if d['num'] == 3:
            def n_base(curr):
                cx, cy = curr
                for dx,dy in [(0,1),(0,-1),(1,0),(-1,0)]:
                    nx, ny = cx+dx, cy+dy
                    if 0<=nx<w and 0<=ny<h and lines[ny][nx] in (' ','S','G'): yield nx,ny
            def n_ow(curr):
                cx, cy = curr
                for dx,dy,dr in [(0,1,'DOWN'),(0,-1,'UP'),(1,0,'RIGHT'),(-1,0,'LEFT')]:
                    nx, ny = cx+dx, cy+dy
                    if 0<=nx<w and 0<=ny<h and lines[ny][nx] in (' ','S','G'):
                        isf = next((o for o in d['objs']['oneWays'] if o['x']==cx and o['y']==cy), None)
                        ist = next((o for o in d['objs']['oneWays'] if o['x']==nx and o['y']==ny), None)
                        if isf and isf['dir'] != dr: continue
                        if ist and ist['dir'] != dr: continue
                        yield nx,ny
            
            db = bfs(start, [goal], n_base)
            do = bfs(start, [goal], n_ow)
            out.write(f"Base reachable: {db != -1}\n")
            out.write(f"One-way reachable: {format_res(do != -1)} ({do})\n")
            
        elif d['num'] == 4:
            mw1, mw2, sw = d['objs']['movingWalls'][0], d['objs']['movingWalls'][1], d['objs']['switches'][0]
            def n_state(state):
                def n(curr):
                    cx, cy = curr
                    for dx,dy in [(0,1),(0,-1),(1,0),(-1,0)]:
                        nx, ny = cx+dx, cy+dy
                        if 0<=nx<w and 0<=ny<h and lines[ny][nx] in (' ','S','G'):
                            if nx==mw1['x'] and ny==mw1['y'] and ((state==0 and not mw1['init']) or (state==1 and mw1['init'])): continue
                            if nx==mw2['x'] and ny==mw2['y'] and ((state==0 and not mw2['init']) or (state==1 and mw2['init'])): continue
                            yield nx,ny
                return n
            d_sw = bfs(start, [(sw['x'], sw['y'])], n_state(0))
            d_g0 = bfs(start, [goal], n_state(0))
            d_g1 = bfs((sw['x'], sw['y']), [goal], n_state(1))
            out.write(f"State 0 -> Switch: {format_res(d_sw != -1)}\n")
            out.write(f"State 0 -> Goal blocked: {format_res(d_g0 == -1)}\n")
            out.write(f"State 1 -> Goal: {format_res(d_g1 != -1)}\n")
            
        elif d['num'] == 5:
            gt1, gt2, pl, sw = d['objs']['gates'][0], d['objs']['gates'][1], d['objs']['plates'][0], d['objs']['switches'][0]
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
            out.write(f"Start -> Switch: {format_res(d_sw != -1)}\n")
            out.write(f"Switch -> Plate: {format_res(d_pl != -1)}\n")
            out.write(f"Plate -> Goal: {format_res(d_gl != -1)}\n")
            
        elif d['num'] == 7:
            sw, sc1, sc2 = d['objs']['switches'][0], d['objs']['stateChanges'][0], d['objs']['stateChanges'][1]
            def n_state(state):
                def n(curr):
                    cx, cy = curr
                    for dx,dy in [(0,1),(0,-1),(1,0),(-1,0)]:
                        nx, ny = cx+dx, cy+dy
                        if 0<=nx<w and 0<=ny<h and lines[ny][nx] in (' ','S','G','T'):
                            if nx==sc1['x'] and ny==sc1['y'] and state != sc1['init']: continue
                            if nx==sc2['x'] and ny==sc2['y'] and state != sc2['init']: continue
                            yield nx,ny
                return n
            d_sw = bfs(start, [(sw['x'], sw['y'])], n_state(0))
            d_g0 = bfs(start, [goal], n_state(0))
            d_g1 = bfs((sw['x'], sw['y']), [goal], n_state(1))
            out.write(f"State 0 -> Trigger: {format_res(d_sw != -1)}\n")
            out.write(f"State 0 -> Goal blocked: {format_res(d_g0 == -1)}\n")
            out.write(f"State 1 -> Goal: {format_res(d_g1 != -1)}\n")
            
        elif d['num'] == 8:
            sw, hp = d['objs']['switches'][0], d['objs']['hiddenPaths'][0]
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
            out.write(f"Start -> Switch: {format_res(d_sw != -1)}\n")
            out.write(f"Before reveal -> Goal blocked: {format_res(d_g0 == -1)}\n")
            out.write(f"After reveal -> Goal: {format_res(d_g1 != -1)}\n")
            
        elif d['num'] == 9:
            gate, r1, r2, r3 = d['objs']['sequenceLocks'][0], d['objs']['sequenceLocks'][0]['r1'], d['objs']['sequenceLocks'][0]['r2'], d['objs']['sequenceLocks'][0]['r3']
            def n_state(g_open):
                def n(curr):
                    cx, cy = curr
                    for dx,dy in [(0,1),(0,-1),(1,0),(-1,0)]:
                        nx, ny = cx+dx, cy+dy
                        if 0<=nx<w and 0<=ny<h:
                            if lines[ny][nx] in (' ','S','G') or (nx==gate['gateX'] and ny==gate['gateY'] and g_open):
                                yield nx,ny
                return n
            d_g0 = bfs(start, [goal], n_state(False))
            d_r1 = bfs(start, [r1], n_state(False))
            d_r2 = bfs(r1, [r2], n_state(False))
            d_r3 = bfs(r2, [r3], n_state(False))
            d_g1 = bfs(r3, [goal], n_state(True))
            out.write(f"Before sequence -> Goal blocked: {format_res(d_g0 == -1)}\n")
            out.write(f"Start -> Rune 1: {format_res(d_r1 != -1)}\n")
            out.write(f"Rune 1 -> Rune 2: {format_res(d_r2 != -1)}\n")
            out.write(f"Rune 2 -> Rune 3: {format_res(d_r3 != -1)}\n")
            out.write(f"After sequence -> Goal: {format_res(d_g1 != -1)}\n")
            
        elif d['num'] == 10:
            sw, hp = d['objs']['switches'][0], d['objs']['hiddenPaths'][0]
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
            out.write(f"Start -> Switch: {format_res(d_sw != -1)}\n")
            out.write(f"Before reveal -> Goal blocked: {format_res(d_g0 == -1)}\n")
            out.write(f"After reveal -> Goal: {format_res(d_g1 != -1)}\n")
