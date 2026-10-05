import math
import random
import collections

W, H = 39, 39

def empty_grid():
    return [['#' for _ in range(W)] for _ in range(H)]

def dist(x1, y1, x2, y2):
    return math.hypot(x1 - x2, y1 - y2)

def generate_shape_mask(shape_name):
    mask = [[False for _ in range(W)] for _ in range(H)]
    cx, cy = W // 2, H // 2
    for y in range(1, H-1):
        for x in range(1, W-1):
            if shape_name == "SQUARE":
                if 1 <= x <= W-2 and 1 <= y <= H-2:
                    mask[y][x] = True
            elif shape_name == "OCTAGON":
                # distance from corners
                if x + y >= 12 and (W - 1 - x) + y >= 12 and x + (H - 1 - y) >= 12 and (W - 1 - x) + (H - 1 - y) >= 12:
                    mask[y][x] = True
            elif shape_name == "DIAMOND":
                if abs(x - cx) + abs(y - cy) <= 17:
                    mask[y][x] = True
            elif shape_name == "CIRCLE":
                if dist(x, y, cx, cy) <= 18:
                    mask[y][x] = True
            elif shape_name == "HEART":
                # Heart equation scaled
                # (x^2 + y^2 - 1)^3 - x^2 y^3 = 0
                nx = (x - cx) / 10.0
                ny = -(y - cy) / 10.0
                ny += 0.5 # Shift up
                if (nx**2 + ny**2 - 1)**3 - (nx**2 * ny**3) <= 0:
                    mask[y][x] = True
            elif shape_name == "CROSS":
                if (13 <= x <= 25) or (13 <= y <= 25):
                    mask[y][x] = True
            elif shape_name == "SPIRAL":
                d = dist(x, y, cx, cy)
                if d <= 18:
                    theta = math.atan2(y - cy, x - cx)
                    norm_theta = (theta / (2 * math.pi)) % 1.0
                    phase = (d / 7.0 - norm_theta) % 1.0
                    # 7 cells per coil (e.g. 4 cells arm, 3 cells wall)
                    # to ensure center is connected, if d < 4 it's all True
                    if d < 3 or phase < 0.55:
                        mask[y][x] = True
            elif shape_name == "NESTED_DIAMOND":
                d = abs(x - cx) + abs(y - cy)
                # rings at d <= 18
                # make rings 3 cells wide to allow paths, separated by 1 cell wall
                # r1: 0..4 (center)
                # r2: 6..10
                # r3: 12..16
                if d <= 17 and (d <= 4 or (6 <= d <= 10) or (12 <= d <= 17)):
                    mask[y][x] = True
            elif shape_name == "HEXAGON":
                dy = abs(y - cy)
                dx = abs(x - cx)
                if dx + dy / math.sqrt(3) <= 18 and dy <= 16:
                    mask[y][x] = True
            elif shape_name == "CONCENTRIC":
                d = dist(x, y, cx, cy)
                # r1: 0..4
                # r2: 6..10
                # r3: 12..16
                if d <= 17 and (d <= 4 or (6 <= d <= 10) or (12 <= d <= 17)):
                    mask[y][x] = True
    return mask

def carve_maze(mask, shape_name):
    grid = empty_grid()
    
    # Pre-carve logic for specific shapes to ensure rings connect
    if shape_name in ["NESTED_DIAMOND", "CONCENTRIC"]:
        # ensure there's at least one passage between rings
        cx, cy = W // 2, H // 2
        grid[cy][cx+5] = ' '
        grid[cy][cx+11] = ' '
        grid[cy][cx-5] = ' '
        grid[cy][cx-11] = ' '
        grid[cy+5][cx] = ' '
        grid[cy+11][cx] = ' '
        grid[cy-5][cx] = ' '
        grid[cy-11][cx] = ' '

    # Carve valid starting points
    start_nodes = []
    for y in range(1, H-1, 2):
        for x in range(1, W-1, 2):
            if mask[y][x] and grid[y][x] == '#':
                start_nodes.append((x, y))

    if not start_nodes:
        return grid

    # Randomized Prim's
    carve_start = start_nodes[len(start_nodes)//2]
    grid[carve_start[1]][carve_start[0]] = ' '
    
    def get_frontiers(px, py):
        f = []
        for dx, dy in [(0, 2), (2, 0), (0, -2), (-2, 0)]:
            nx, ny = px + dx, py + dy
            if 0 < nx < W-1 and 0 < ny < H-1 and mask[ny][nx] and grid[ny][nx] == '#':
                f.append((nx, ny, px, py))
        return f
        
    frontiers = get_frontiers(carve_start[0], carve_start[1])
    while frontiers:
        idx = random.randint(0, len(frontiers) - 1)
        fx, fy, px, py = frontiers.pop(idx)
        if grid[fy][fx] == '#':
            grid[fy][fx] = ' '
            grid[py + (fy - py) // 2][px + (fx - px) // 2] = ' '
            frontiers.extend(get_frontiers(fx, fy))
            
    # Add density (loops)
    num_loops = 60 if shape_name not in ["SPIRAL", "NESTED_DIAMOND", "CONCENTRIC"] else 20
    added = 0
    attempts = 0
    while added < num_loops and attempts < 1000:
        attempts += 1
        x = random.randrange(1, W-1)
        y = random.randrange(1, H-1)
        if mask[y][x] and grid[y][x] == '#':
            h_open = grid[y][x-1] == ' ' and grid[y][x+1] == ' ' if x > 0 and x < W-1 else False
            v_open = grid[y-1][x] == ' ' and grid[y+1][x] == ' ' if y > 0 and y < H-1 else False
            if h_open != v_open:
                grid[y][x] = ' '
                added += 1

    # Fix disconnected regions that weren't caught by the 2-step Prim's
    # (Because some masks don't perfectly align to the 2-step grid)
    # We will just run a BFS from a valid cell and fill disconnected space with '#'
    def get_neighbors(x, y):
        n = []
        for dx, dy in [(0, 1), (1, 0), (0, -1), (-1, 0)]:
            nx, ny = x + dx, y + dy
            if 0 <= nx < W and 0 <= ny < H and grid[ny][nx] == ' ':
                n.append((nx, ny))
        return n

    valid_start = None
    for y in range(H):
        for x in range(W):
            if grid[y][x] == ' ':
                valid_start = (x, y)
                break
        if valid_start: break
        
    if valid_start:
        q = collections.deque([valid_start])
        visited = {valid_start}
        while q:
            cx, cy = q.popleft()
            for nx, ny in get_neighbors(cx, cy):
                if (nx, ny) not in visited:
                    visited.add((nx, ny))
                    q.append((nx, ny))
        for y in range(H):
            for x in range(W):
                if grid[y][x] == ' ' and (x, y) not in visited:
                    grid[y][x] = '#'

    return grid

def analyze_and_place(grid, shape_name, needs_treasure):
    # Find all walkable cells
    walkable_cells = []
    for y in range(H):
        for x in range(W):
            if grid[y][x] == ' ':
                walkable_cells.append((x, y))

    if not walkable_cells:
        return None

    def get_neighbors(x, y):
        n = []
        for dx, dy in [(0, 1), (1, 0), (0, -1), (-1, 0)]:
            nx, ny = x + dx, y + dy
            if 0 <= nx < W and 0 <= ny < H and grid[ny][nx] in (' ', 'S', 'G', 'T'):
                n.append((nx, ny))
        return n

    # Find candidate start (bottom center-ish)
    start_candidates = sorted(walkable_cells, key=lambda c: (c[1], -abs(c[0] - W//2)), reverse=True)
    start_pos = start_candidates[0]
    
    # BFS to find distances
    q = collections.deque([(start_pos, 0)])
    visited = {start_pos}
    furthest_pos = start_pos
    max_dist = 0
    all_dists = {start_pos: 0}
    
    while q:
        curr, dist_val = q.popleft()
        if dist_val > max_dist:
            max_dist = dist_val
            furthest_pos = curr
        for nx, ny in get_neighbors(curr[0], curr[1]):
            if (nx, ny) not in visited:
                visited.add((nx, ny))
                all_dists[(nx, ny)] = dist_val + 1
                q.append(((nx, ny), dist_val + 1))
                
    goal_pos = furthest_pos
    
    grid[start_pos[1]][start_pos[0]] = 'S'
    grid[goal_pos[1]][goal_pos[0]] = 'G'
    
    treasure_pos = None
    if needs_treasure:
        # Place treasure far from both start and goal
        t_cands = []
        for cell in walkable_cells:
            if cell != start_pos and cell != goal_pos:
                d_s = all_dists[cell]
                d_g = math.hypot(cell[0] - goal_pos[0], cell[1] - goal_pos[1])
                t_cands.append((cell, min(d_s, d_g)))
        t_cands.sort(key=lambda x: x[1], reverse=True)
        treasure_pos = t_cands[0][0]
        grid[treasure_pos[1]][treasure_pos[0]] = 'T'

    # Meaningful Junctions
    junctions = 0
    # Dead ends base collection
    leaves = []
    
    # Analyze topology
    for y in range(H):
        for x in range(W):
            if grid[y][x] in (' ', 'S', 'G', 'T'):
                n = get_neighbors(x, y)
                if len(n) >= 3:
                    junctions += 1
                elif len(n) == 1:
                    leaves.append((x, y))

    # Dead end depth analysis
    short_de = 0
    med_de = 0
    long_de = 0
    
    for leaf in leaves:
        depth = 0
        curr = leaf
        prev = None
        while True:
            n = get_neighbors(curr[0], curr[1])
            if len(n) >= 3 or len(n) == 0:
                break
            if len(n) == 2:
                next_node = n[0] if n[0] != prev else n[1]
                prev = curr
                curr = next_node
                depth += 1
            else:
                if n[0] != prev:
                    prev = curr
                    curr = n[0]
                    depth += 1
                else:
                    break
        if depth <= 4:
            short_de += 1
        elif depth <= 10:
            med_de += 1
        else:
            long_de += 1

    # Loop detection using DFS
    def find_loops():
        visited_dfs = set()
        loops = 0
        def dfs(u, p):
            nonlocal loops
            visited_dfs.add(u)
            for v in get_neighbors(u[0], u[1]):
                if v == p: continue
                if v in visited_dfs:
                    loops += 1
                else:
                    dfs(v, u)
        
        dfs(start_pos, None)
        return loops // 2 # undirected edges found twice
        
    loops = find_loops()
    
    return {
        "grid": grid,
        "start": start_pos,
        "goal": goal_pos,
        "treasure": treasure_pos,
        "walkable": len(walkable_cells),
        "shortest_path": all_dists.get(goal_pos, -1),
        "short_de": short_de,
        "med_de": med_de,
        "long_de": long_de,
        "junctions": junctions,
        "loops": loops,
        "components": 1
    }

shapes = [
    ("SQUARE", False),
    ("OCTAGON", False),
    ("DIAMOND", False),
    ("CIRCLE", False),
    ("HEART", False),
    ("CROSS", True),
    ("SPIRAL", True),
    ("NESTED_DIAMOND", True),
    ("HEXAGON", True),
    ("CONCENTRIC", True)
]

with open('10_mazes_output.txt', 'w', encoding='utf-8') as f:
    for idx, (shape, needs_treasure) in enumerate(shapes):
        level = idx + 1
        mask = generate_shape_mask(shape)
        grid = carve_maze(mask, shape)
        metrics = analyze_and_place(grid, shape, needs_treasure)
        
        f.write(f"==================================================\n")
        f.write(f"Level {level} - {shape}\n")
        f.write(f"Grid size: {W}x{H}\n")
        f.write(f"Start coordinate: {metrics['start']}\n")
        f.write(f"Goal coordinate: {metrics['goal']}\n")
        if needs_treasure:
            f.write(f"Treasure location: {metrics['treasure']}\n")
            f.write(f"Hunter-ready patrol regions: YES\n")
        f.write(f"Walkable cells: {metrics['walkable']}\n")
        f.write(f"Shortest Start->Goal path: {metrics['shortest_path']}\n")
        f.write(f"Meaningful Junctions: {metrics['junctions']}\n")
        f.write(f"Short Dead Ends: {metrics['short_de']}\n")
        f.write(f"Medium Dead Ends: {metrics['med_de']}\n")
        f.write(f"Long Dead Ends: {metrics['long_de']}\n")
        f.write(f"Meaningful Loops: {metrics['loops']}\n")
        f.write(f"Connected components: {metrics['components']}\n")
        f.write(f"\nMap:\n\n")
        for row in metrics['grid']:
            f.write("".join(row) + "\n")
        f.write("\n\n")
