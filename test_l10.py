import collections

designs = [
    {
        "num": 10, "w": 17, "h": 17, "s": (1,1), "g": (15,1),
        "map": """\
#################
#S  #       #  G#
### # ##### # ###
#   #   #   #   #
# ### # # # ### #
#   # # # #   # #
### # # # ### # #
#   #       # # #
# ########### # #
#             # #
############# # #
#             # #
# ############# #
#               #
############### #
#               #
#################""",
        "objs": {
            "switches": [{"x": 1, "y": 13}],
            "hiddenPaths": [{"x": 15, "y": 2}],
            "oneways": [{"x": 5, "y": 5, "dir": "DOWN"}, {"x": 9, "y": 5, "dir": "UP"}],
            "decoys": [{"x": 7, "y": 7}]
        }
    }
]

def format_res(ok): return "PASS" if ok else "FAIL"

for d in designs:
    print(f"\n{'='*50}\nL{d['num']:02} Validation\n{'='*50}\n")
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
                            if cx==ow2['x'] and cy==ow2['y'] and (dx,dy) != (0,-1): continue
                            if nx==ow2['x'] and ny==ow2['y'] and (dx,dy) != (0,-1): continue
                        yield nx, ny
        return n
    
    d_decoy = bfs(start, [(decoy['x'], decoy['y'])], get_n())
    d_sw0 = bfs(start, [(sw['x'], sw['y'])], get_n())
    d_g0 = bfs(start, [goal], get_n(hp_revealed=False))
    d_sw_to_g = bfs((sw['x'], sw['y']), [goal], get_n(hp_revealed=True))
    
    print(f"S -> Decoy reachable: {format_res(d_decoy != -1)}")
    print(f"S -> Switch reachable: {format_res(d_sw0 != -1)}")
    print(f"Before Switch: S -> Goal impossible: {format_res(d_g0 == -1)}")
    print(f"After Switch: Switch -> Goal reachable: {format_res(d_sw_to_g != -1)}")
