import collections

designs = [
    {
        "num": 3, "w": 15, "h": 15, "s": (1,1), "g": (13,1),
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
        "objs": {
            "oneways": [{"x": 1, "y": 5, "dir": "DOWN"}, {"x": 13, "y": 5, "dir": "UP"}]
        }
    },
    {
        "num": 4, "w": 17, "h": 17, "s": (1,1), "g": (15,1),
        "map": """\
#################
#S      #      G#
# ##### # ##### #
#     # # #     #
##### # # # #####
#     # # #     #
# ##### # ##### #
#     # # #     #
##### # # # #####
#     # # #     #
# ##### # ##### #
#     # # #     #
##### # # # #####
#     # # #     #
# ##### # ##### #
#               #
#################""",
        "objs": {
            "switches": [{"x": 1, "y": 15}],
            "movingWalls": [{"x": 1, "y": 9, "init": False}, {"x": 15, "y": 9, "init": True}]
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
            "gates": [{"x": 14, "y": 15, "id": 1}, {"x": 8, "y": 9, "id": 2}],
            "plates": [{"x": 8, "y": 11}]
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
#               #
#################""",
        "objs": {
            "switches": [{"x": 8, "y": 3}],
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
#S      #     #G#
# ##### # ### ###
#     # # #     #
##### # # # #####
#     # # #     #
# ##### # ##### #
#     # # #     #
##### # # # #####
#     # # #     #
# ##### # ##### #
#     # # #     #
##### # # # #####
#     # # #     #
# # ### # ### # #
#               #
#################""",
        "objs": {
            "sequenceLocks": [{"gateX": 15, "gateY": 2, "r1": (13,2), "r2": (3,14), "r3": (13,14)}]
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
            "switches": [{"x": 1, "y": 15}],
            "hiddenPaths": [{"x": 14, "y": 15}],
            "oneways": [{"x": 5, "y": 5, "dir": "DOWN"}, {"x": 9, "y": 11, "dir": "RIGHT"}],
            "decoys": [{"x": 5, "y": 11}]
        }
    }
]

def run_validation():
    with open('validation_results_rev4.txt', 'w') as f:
        for d in designs:
            f.write(f"\n{'='*50}\nL{d['num']:02} Validation\n{'='*50}\n")
            lines = d['map'].strip().split('\n')
            w, h = len(lines[0]), len(lines)
            start, goal = d['s'], d['g']
            f.write(f"Dimensions: {w}x{h}\n")
            f.write(f"S at {start}, G at {goal}\n")
            
            def bfs(start, targets, get_neighbors, return_path=False):
                q = collections.deque([(start, [start])])
                visited = set([start])
                while q:
                    curr, path = q.popleft()
                    if curr in targets: return (len(path)-1, path) if return_path else len(path)-1
                    for nxt in get_neighbors(curr):
                        if nxt not in visited:
                            visited.add(nxt)
                            q.append((nxt, path + [nxt]))
                return (-1, []) if return_path else -1

            if d['num'] == 3:
                ow1, ow2 = d['objs']['oneways'][0], d['objs']['oneways'][1]
                def get_n(ignore_ow=False):
                    def n(curr):
                        cx, cy = curr
                        for dx, dy in [(0,-1),(1,0),(0,1),(-1,0)]:
                            nx, ny = cx+dx, cy+dy
                            if 0<=nx<w and 0<=ny<h and lines[ny][nx] in (' ', 'S', 'G'):
                                if not ignore_ow:
                                    # Forward constraints
                                    if cx==ow1['x'] and cy==ow1['y'] and (dx,dy) != (0,1): continue # DOWN
                                    if nx==ow1['x'] and ny==ow1['y'] and (dx,dy) != (0,1): continue
                                    
                                    if cx==ow2['x'] and cy==ow2['y'] and (dx,dy) != (0,-1): continue # UP
                                    if nx==ow2['x'] and ny==ow2['y'] and (dx,dy) != (0,-1): continue
                                yield nx, ny
                    return n
                
                dist_ow_ign, _ = bfs(start, [goal], get_n(ignore_ow=True), True)
                dist_ow_fwd, _ = bfs(start, [goal], get_n(ignore_ow=False), True)
                dist_s_ow1 = bfs(start, [(ow1['x'], ow1['y'])], get_n())
                f.write(f"S -> OneWay1 reachable: {dist_s_ow1 != -1}\n")
                f.write(f"Normal BFS distance (ignores OneWays): {dist_ow_ign}\n")
                f.write(f"OneWay-aware solution distance: {dist_ow_fwd}\n")
                
                # Reverse traversal test
                def n_rev(curr):
                    cx, cy = curr
                    for dx, dy in [(0,-1),(1,0),(0,1),(-1,0)]:
                        nx, ny = cx+dx, cy+dy
                        if 0<=nx<w and 0<=ny<h and lines[ny][nx] in (' ', 'S', 'G'):
                            if cx==ow1['x'] and cy==ow1['y'] and (dx,dy) == (0,-1): yield nx, ny # Reverse DOWN -> UP
                            elif nx==ow1['x'] and ny==ow1['y'] and (dx,dy) == (0,-1): yield nx, ny
                            elif cx==ow2['x'] and cy==ow2['y'] and (dx,dy) == (0,1): yield nx, ny # Reverse UP -> DOWN
                            elif nx==ow2['x'] and ny==ow2['y'] and (dx,dy) == (0,1): yield nx, ny
                d_rev1 = bfs((ow1['x'], ow1['y']+1), [(ow1['x'], ow1['y'])], n_rev)
                f.write(f"Reverse traversal OW1 possible: {d_rev1 != -1}\n")

            elif d['num'] == 4:
                mw1, mw2, sw = d['objs']['movingWalls'][0], d['objs']['movingWalls'][1], d['objs']['switches'][0]
                def get_n(state):
                    def n(curr):
                        cx, cy = curr
                        for dx, dy in [(0,-1),(1,0),(0,1),(-1,0)]:
                            nx, ny = cx+dx, cy+dy
                            if 0<=nx<w and 0<=ny<h and lines[ny][nx] in (' ', 'S', 'G'):
                                if nx==mw1['x'] and ny==mw1['y'] and ((state==0 and mw1['init']) or (state==1 and not mw1['init'])): continue
                                if nx==mw2['x'] and ny==mw2['y'] and ((state==0 and mw2['init']) or (state==1 and not mw2['init'])): continue
                                yield nx, ny
                    return n
                
                d_sw0 = bfs(start, [(sw['x'], sw['y'])], get_n(0))
                d_g0 = bfs(start, [goal], get_n(0))
                d_g1 = bfs((sw['x'], sw['y']), [goal], get_n(1))
                f.write(f"STATE 0: S -> Switch reachable: {d_sw0 != -1}\n")
                f.write(f"STATE 0: S -> Goal blocked: {d_g0 == -1}\n")
                f.write(f"STATE 1: Switch -> Goal reachable: {d_g1 != -1}\n")
                
            elif d['num'] == 5:
                gate1, gate2, sw, pl = d['objs']['gates'][0], d['objs']['gates'][1], d['objs']['switches'][0], d['objs']['plates'][0]
                def get_n(g1, g2):
                    def n(curr):
                        cx, cy = curr
                        for dx, dy in [(0,-1),(1,0),(0,1),(-1,0)]:
                            nx, ny = cx+dx, cy+dy
                            if 0<=nx<w and 0<=ny<h:
                                c = lines[ny][nx]
                                if c in (' ', 'S', 'G') or (c == '#' and nx==gate1['x'] and ny==gate1['y'] and g1) or (c == '#' and nx==gate2['x'] and ny==gate2['y'] and g2):
                                    yield nx, ny
                    return n
                
                d_pl_g1_closed = bfs(start, [(pl['x'], pl['y'])], get_n(False, False))
                d_g_g2_closed = bfs((pl['x'], pl['y']), [goal], get_n(True, False))
                d_sw = bfs(start, [(sw['x'], sw['y'])], get_n(False, False))
                d_sw_to_pl = bfs((sw['x'], sw['y']), [(pl['x'], pl['y'])], get_n(True, False))
                d_pl_to_g = bfs((pl['x'], pl['y']), [goal], get_n(True, True))
                
                f.write(f"Gate 1 Closed -> Plate inaccessible: {d_pl_g1_closed == -1}\n")
                f.write(f"Gate 2 Closed -> Goal inaccessible: {d_g_g2_closed == -1}\n")
                f.write(f"S -> Switch reachable: {d_sw != -1}\n")
                f.write(f"Switch -> Plate (Gate 1 Open): {d_sw_to_pl != -1}\n")
                f.write(f"Plate -> Goal (Gate 2 Open): {d_pl_to_g != -1}\n")
                
            elif d['num'] == 6:
                def get_n():
                    def n(curr):
                        cx, cy = curr
                        for dx, dy in [(0,-1),(1,0),(0,1),(-1,0)]:
                            nx, ny = cx+dx, cy+dy
                            if 0<=nx<w and 0<=ny<h and lines[ny][nx] in (' ', 'S', 'G'):
                                yield nx, ny
                    return n
                
                dist = bfs(start, [goal], get_n())
                f.write(f"Shortest path length: {dist}\n")
                
            elif d['num'] == 7:
                sw, sc1, sc2 = d['objs']['switches'][0], d['objs']['stateChanges'][0], d['objs']['stateChanges'][1]
                def get_n(state):
                    def n(curr):
                        cx, cy = curr
                        for dx, dy in [(0,-1),(1,0),(0,1),(-1,0)]:
                            nx, ny = cx+dx, cy+dy
                            if 0<=nx<w and 0<=ny<h and lines[ny][nx] in (' ', 'S', 'G', 'T'):
                                if nx==sc1['x'] and ny==sc1['y'] and state != sc1['init']: continue
                                if nx==sc2['x'] and ny==sc2['y'] and state != sc2['init']: continue
                                yield nx, ny
                    return n
                
                d_sw = bfs(start, [(sw['x'], sw['y'])], get_n(0))
                d_g0 = bfs(start, [goal], get_n(0))
                d_g1 = bfs((sw['x'], sw['y']), [goal], get_n(1))
                
                f.write(f"STATE 0: S -> Trigger reachable: {d_sw != -1}\n")
                f.write(f"STATE 0: S -> Goal unreachable: {d_g0 == -1}\n")
                f.write(f"STATE 1: Trigger -> Goal reachable: {d_g1 != -1}\n")
                
            elif d['num'] == 8:
                sw, hp = d['objs']['switches'][0], d['objs']['hiddenPaths'][0]
                def get_n(revealed):
                    def n(curr):
                        cx, cy = curr
                        for dx, dy in [(0,-1),(1,0),(0,1),(-1,0)]:
                            nx, ny = cx+dx, cy+dy
                            if 0<=nx<w and 0<=ny<h:
                                c = lines[ny][nx]
                                if c in (' ', 'S', 'G') or (c == '#' and nx==hp['x'] and ny==hp['y'] and revealed):
                                    yield nx, ny
                    return n
                
                d_sw = bfs(start, [(sw['x'], sw['y'])], get_n(False))
                d_g0 = bfs(start, [goal], get_n(False))
                d_g1 = bfs((sw['x'], sw['y']), [goal], get_n(True))
                
                f.write(f"Before Switch: S -> Switch reachable: {d_sw != -1}\n")
                f.write(f"Before Switch: S -> Goal impossible: {d_g0 == -1}\n")
                f.write(f"After Switch: Switch -> Goal reachable: {d_g1 != -1}\n")
                
            elif d['num'] == 9:
                gate, r1, r2, r3 = d['objs']['sequenceLocks'][0], d['objs']['sequenceLocks'][0]['r1'], d['objs']['sequenceLocks'][0]['r2'], d['objs']['sequenceLocks'][0]['r3']
                def get_n(g_open):
                    def n(curr):
                        cx, cy = curr
                        for dx, dy in [(0,-1),(1,0),(0,1),(-1,0)]:
                            nx, ny = cx+dx, cy+dy
                            if 0<=nx<w and 0<=ny<h:
                                c = lines[ny][nx]
                                if c in (' ', 'S', 'G') or (c == '#' and nx==gate['gateX'] and ny==gate['gateY'] and g_open):
                                    yield nx, ny
                    return n
                
                d_r1 = bfs(start, [r1], get_n(False))
                d_r2 = bfs(start, [r2], get_n(False))
                d_r3 = bfs(start, [r3], get_n(False))
                
                d_g0 = bfs(start, [goal], get_n(False))
                
                d_r1_to_r2 = bfs(r1, [r2], get_n(False))
                d_r2_to_r3 = bfs(r2, [r3], get_n(False))
                d_r3_to_g = bfs(r3, [goal], get_n(True))
                
                f.write(f"S -> Gate blocked (Before Seq): {d_g0 == -1}\n")
                f.write(f"S -> Rune 1 reachable: {d_r1 != -1}\n")
                f.write(f"S -> Rune 2 reachable: {d_r2 != -1}\n")
                f.write(f"S -> Rune 3 reachable: {d_r3 != -1}\n")
                f.write(f"Correct Seq (R1->R2->R3->Goal): {d_r1_to_r2 != -1 and d_r2_to_r3 != -1 and d_r3_to_g != -1}\n")
                
            elif d['num'] == 10:
                ow1, ow2, decoy, sw, hp = d['objs']['oneways'][0], d['objs']['oneways'][1], d['objs']['decoys'][0], d['objs']['switches'][0], d['objs']['hiddenPaths'][0]
                def get_n(ignore_ow=False, hp_revealed=False):
                    def n(curr):
                        cx, cy = curr
                        for dx, dy in [(0,-1),(1,0),(0,1),(-1,0)]:
                            nx, ny = cx+dx, cy+dy
                            if 0<=nx<w and 0<=ny<h:
                                c = lines[ny][nx]
                                if c in (' ', 'S', 'G') or (c == '#' and nx==hp['x'] and ny==hp['y'] and hp_revealed):
                                    if not ignore_ow:
                                        if cx==ow1['x'] and cy==ow1['y'] and (dx,dy) != (0,1): continue
                                        if nx==ow1['x'] and ny==ow1['y'] and (dx,dy) != (0,1): continue
                                        if cx==ow2['x'] and cy==ow2['y'] and (dx,dy) != (1,0): continue
                                        if nx==ow2['x'] and ny==ow2['y'] and (dx,dy) != (1,0): continue
                                    yield nx, ny
                    return n
                
                d_decoy = bfs(start, [(decoy['x'], decoy['y'])], get_n())
                d_sw0 = bfs(start, [(sw['x'], sw['y'])], get_n())
                d_g0 = bfs(start, [goal], get_n(hp_revealed=False))
                d_sw_to_g = bfs((sw['x'], sw['y']), [goal], get_n(hp_revealed=True))
                
                f.write(f"S -> Decoy reachable: {d_decoy != -1}\n")
                f.write(f"S -> Switch reachable: {d_sw0 != -1}\n")
                f.write(f"Before Switch: S -> Goal impossible: {d_g0 == -1}\n")
                f.write(f"After Switch: Switch -> Goal reachable: {d_sw_to_g != -1}\n")

run_validation()
print("Validation complete. See validation_results_rev4.txt")
