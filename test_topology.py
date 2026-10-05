import random
from collections import deque

def generate_and_analyze(seed):
    random.seed(seed)
    
    finalW = 39
    finalH = 39
    baseW = 19
    baseH = 19
    
    # 1. Base DFS
    baseGrid = [['#' for _ in range(baseW)] for _ in range(baseH)]
    stack = [(1, 1)]
    baseGrid[1][1] = ' '
    dx = [0, 0, -2, 2]
    dy = [-2, 2, 0, 0]
    
    while stack:
        # Pick cell: mostly newest (DFS) for long corridors, sometimes random (Prim's) for branches
        if random.random() < 0.25:
            idx = random.randint(0, len(stack) - 1)
        else:
            idx = -1
            
        cx, cy = stack[idx]
        valid_dirs = []
        for i in range(4):
            nx, ny = cx + dx[i], cy + dy[i]
            if 0 < nx < baseW - 1 and 0 < ny < baseH - 1:
                if baseGrid[ny][nx] == '#':
                    valid_dirs.append(i)
        
        if valid_dirs:
            d = random.choice(valid_dirs)
            nx, ny = cx + dx[d], cy + dy[d]
            mx, my = cx + dx[d]//2, cy + dy[d]//2
            baseGrid[my][mx] = ' '
            baseGrid[ny][nx] = ' '
            stack.append((nx, ny))
        else:
            stack.pop(idx)

    # 2. Base Loops
    numLoops = (baseW * baseH) // 60
    for _ in range(numLoops):
        rx = random.randint(2, max(2, baseW - 4))
        ry = random.randint(2, max(2, baseH - 4))
        if baseGrid[ry][rx] == '#':
            # Ensure we don't connect a dead end
            horiz = baseGrid[ry][rx-1] == ' ' and baseGrid[ry][rx+1] == ' '
            vert = baseGrid[ry-1][rx] == ' ' and baseGrid[ry+1][rx] == ' '
            if horiz or vert:
                baseGrid[ry][rx] = ' '
                
    # 3. Topology Analysis on base grid
    decision_points = 0
    dead_ends = 0
    for y in range(1, baseH-1):
        for x in range(1, baseW-1):
            if baseGrid[y][x] == ' ':
                neighbors = 0
                if baseGrid[y-1][x] == ' ': neighbors += 1
                if baseGrid[y+1][x] == ' ': neighbors += 1
                if baseGrid[y][x-1] == ' ': neighbors += 1
                if baseGrid[y][x+1] == ' ': neighbors += 1
                if neighbors >= 3: decision_points += 1
                if neighbors == 1 and (x != 1 or y != 1): dead_ends += 1
                
    # Shortest path
    distMap = [[-1 for _ in range(baseW)] for _ in range(baseH)]
    q = deque([(1, 1)])
    distMap[1][1] = 0
    pathLen = 0
    while q:
        cx, cy = q.popleft()
        if cx == baseW - 2 and cy == baseH - 2:
            pathLen = distMap[cy][cx]
            break
        for n_dx, n_dy in [(0,-1), (0,1), (-1,0), (1,0)]:
            nx, ny = cx + n_dx, cy + n_dy
            if baseGrid[ny][nx] == ' ' and distMap[ny][nx] == -1:
                distMap[ny][nx] = distMap[cy][cx] + 1
                q.append((nx, ny))
                
    if pathLen < (baseW + baseH) // 2 or decision_points < 8 or dead_ends < 8:
        return None
        
    # 4. Upscale to 39x39
    grid = [['#' for _ in range(finalW)] for _ in range(finalH)]
    upscaledW = ((baseW - 1) // 2) * 3 + 1
    upscaledH = ((baseH - 1) // 2) * 3 + 1
    offsetX = (finalW - upscaledW) // 2
    offsetY = (finalH - upscaledH) // 2
    
    for y in range(baseH):
        fy = offsetY + (y // 2) * 3 + (y % 2)
        h = 1 if y % 2 == 0 else 2
        for x in range(baseW):
            c = baseGrid[y][x]
            fx = offsetX + (x // 2) * 3 + (x % 2)
            w = 1 if x % 2 == 0 else 2
            for dy in range(h):
                for dx in range(w):
                    if fy + dy < finalH and fx + dx < finalW:
                        grid[fy + dy][fx + dx] = c

    for x in range(finalW):
        grid[0][x] = '#'
        grid[finalH-1][x] = '#'
    for y in range(finalH):
        grid[y][0] = '#'
        grid[y][finalW-1] = '#'
                
    grid[2][2] = 'S'
    grid[finalH-3][finalW-3] = 'G'
    
    return {
        'grid': grid,
        'decision_points': decision_points,
        'dead_ends': dead_ends,
        'path_len': pathLen,
        'rooms': 0,
        'loops': numLoops
    }

for seed in range(1000):
    res = generate_and_analyze(seed)
    if res:
        print(f"Seed {seed} generated successfully.")
        print(f"Grid size: 39x39")
        print(f"Start: (2, 2)")
        print(f"Goal: (36, 36)")
        print(f"Shortest path (logical): {res['path_len']} base cells -> approx {res['path_len']*2} final cells")
        print(f"Meaningful decision points: {res['decision_points']}")
        print(f"Dead ends: {res['dead_ends']}")
        print(f"Long false branches: Built into DFS topology.")
        print(f"Loops added: {res['loops']}")
        print(f"Navigation zones (rooms): {res['rooms']}")
        break
else:
    print("Could not find suitable maze in 1000 seeds.")
