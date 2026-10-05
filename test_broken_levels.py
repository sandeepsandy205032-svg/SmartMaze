import collections

designs = [
    {
        "num": 4, "w": 17, "h": 17, "s": (1,1), "g": (15,1),
        "map": """\
#################
#S      #      G#
# ##### # ##### #
# #   # # #   # #
# # # # # # # # #
# # # # # # # # #
# # # # # # # # #
# # # # # # # # #
# # # # # # # # #
#   # # # # #   #
##### # # # #####
#     # # #     #
# ##### # ##### #
#       #       #
####### # #######
#               #
#################""",
        "objs": {
            "switches": [{"x": 1, "y": 15}],
            "movingWalls": [{"x": 1, "y": 9, "init": True}, {"x": 15, "y": 9, "init": False}]
        }
    },
    {
        "num": 7, "w": 17, "h": 17, "s": (1,1), "g": (15,1),
        "map": """\
#################
#S  #       #  G#
# # # ##### # # #
# # # #   # # # #
# # # # # # # # #
# # # # # # # # #
# # # # # # # # #
#       #       #
####### # #######
#       #       #
# ##### # ##### #
# #   # # #   # #
# # # # # # # # #
# # # # # # # # #
# # # # # # # # #
#       T       #
#################""",
        "objs": {
            "switches": [{"x": 8, "y": 15}],
            "stateChanges": [{"x": 4, "y": 7, "init": 0}, {"x": 12, "y": 7, "init": 1}]
        }
    },
    {
        "num": 9, "w": 17, "h": 17, "s": (1,1), "g": (15,1),
        "map": """\
#################
#S  #       #  G#
### # ##### ### #
#   #     #   # #
# ####### ### # #
# #       #   # #
# # ##### # ### #
# # #   # #   # #
# # # ### ### # #
# # #     #   # #
# # ####### ### #
# #         #   #
# ########### ###
#             # #
############### #
#               #
#################""",
        "objs": {
            "sequenceLocks": [{"gateX": 14, "gateY": 1, "r1": (1,15), "r2": (7,7), "r3": (13,1)}]
        }
    }
]

def format_res(ok):
    return "PASS" if ok else "FAIL"

for d in designs:
    print(f"\n{'='*50}\nL{d['num']:02}\n{'='*50}")
    lines = d['map'].strip().split('\n')
    w, h = len(lines[0]), len(lines)
    start, goal = d['s'], d['g']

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

    if d['num'] == 4:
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
        print(f"State 0 -> Switch: {format_res(d_sw != -1)}")
        print(f"State 0 -> Goal blocked: {format_res(d_g0 == -1)}")
        print(f"State 1 -> Goal: {format_res(d_g1 != -1)}")
        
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
        print(f"State 0 -> Trigger: {format_res(d_sw != -1)}")
        print(f"State 0 -> Goal blocked: {format_res(d_g0 == -1)}")
        print(f"State 1 -> Goal: {format_res(d_g1 != -1)}")
        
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
        print(f"Before sequence -> Goal blocked: {format_res(d_g0 == -1)}")
        print(f"Start -> Rune 1: {format_res(d_r1 != -1)}")
        print(f"Rune 1 -> Rune 2: {format_res(d_r2 != -1)}")
        print(f"Rune 2 -> Rune 3: {format_res(d_r3 != -1)}")
        print(f"After sequence -> Goal: {format_res(d_g1 != -1)}")
