import collections
import random

def build_level5():
    grid = [['~' for _ in range(39)] for _ in range(39)]
    
    # 1. Build outer Heart boundary
    for y in range(39):
        for x in range(39):
            nx = (x - 19.0) / 13.5
            ny = -(y - 15.5) / 13.0 + 0.1
            val = (nx**2 + ny**2 - 1)**3 - (nx**2) * (ny**3)
            if val <= 0.05:
                grid[y][x] = '#'
                
    # Top notch dip
    grid[2][19] = '~'
    grid[3][19] = '~'
    grid[4][19] = '~'
    grid[5][19] = '~'
    
    # Bottom tip smooth taper
    for y in range(29, 36):
        w = max(1, (35 - y))
        for x in range(19 - w, 19 + w + 1):
            grid[y][x] = '#'
            
    # Ensure outer boundary is '#' where adjacent to '~'
    for y in range(39):
        for x in range(39):
            if grid[y][x] == '#':
                # check if any neighbor is '~' or out of bounds
                is_edge = False
                for dx, dy in [(-1,0),(1,0),(0,-1),(0,1)]:
                    nx, ny = x+dx, y+dy
                    if nx < 0 or nx >= 39 or ny < 0 or ny >= 39 or grid[ny][nx] == '~':
                        is_edge = True
                        break

    # Printable cells inside heart (excluding outer boundary wall)
    valid_inner = []
    for y in range(1, 38):
        for x in range(1, 38):
            if grid[y][x] == '#':
                # Check if it's strictly interior (not adjacent to '~')
                is_boundary = False
                for dy in range(-1, 2):
                    for dx in range(-1, 2):
                        nx, ny = x+dx, y+dy
                        if nx < 0 or nx >= 39 or ny < 0 or ny >= 39 or grid[ny][nx] == '~':
                            is_boundary = True
                            break
                    if is_boundary:
                        break
                if not is_boundary:
                    valid_inner.append((x, y))

    # Generate dense maze on valid_inner using modified DFS / Prim's with braid/loops
    # We want odd-coordinate-like carving or dense carving with loops
    random.seed(42) # Deterministic seed for reproducible excellent maze
    
    walkable = set()
    start_x, start_y = 19, 34
    goal_x, goal_y = 19, 13
    
    # Carve initial tree using DFS from start
    stack = [(start_x, start_y)]
    walkable.add((start_x, start_y))
    
    valid_set = set(valid_inner)
    
    while stack:
        cx, cy = stack[-1]
        neighbors = []
        for dx, dy in [(-2,0),(2,0),(0,-2),(0,2)]:
            nx, ny = cx + dx, cy + dy
            mx, my = cx + dx//2, cy + dy//2
            if (nx, ny) in valid_set and (nx, ny) not in walkable and (mx, my) in valid_set:
                neighbors.append((nx, ny, mx, my))
        if neighbors:
            nx, ny, mx, my = random.choice(neighbors)
            walkable.add((mx, my))
            walkable.add((nx, ny))
            stack.append((nx, ny))
        else:
            stack.pop()

    # Add extra connections to form loops (25+ loops)
    unvisited_walls = []
    for x, y in valid_set:
        if (x, y) not in walkable:
            # count walkable neighbors
            wn = 0
            for dx, dy in [(-1,0),(1,0),(0,-1),(0,1)]:
                if (x+dx, y+dy) in walkable:
                    wn += 1
            if wn >= 2:
                unvisited_walls.append((x, y))
                
    random.shuffle(unvisited_walls)
    # Carve ~35% of candidate loop walls
    for x, y in unvisited_walls[:int(len(unvisited_walls) * 0.35)]:
        walkable.add((x, y))

    # Ensure Goal is walkable and connected
    walkable.add((goal_x, goal_y))
    walkable.add((goal_x, goal_y + 1))
    
    for x, y in walkable:
        grid[y][x] = ' '
        
    grid[start_y][start_x] = 'S'
    grid[goal_y][goal_x] = 'G'
    
    return grid, start_x, start_y, goal_x, goal_y

grid, sx, sy, gx, gy = build_level5()

# Analyze maze stats
total_walkable = 0
dead_ends = 0
junctions_3 = 0
junctions_4 = 0

for y in range(39):
    for x in range(39):
        if grid[y][x] in [' ', 'S', 'G']:
            total_walkable += 1
            # count walkable neighbors
            wn = 0
            for dx, dy in [(-1,0),(1,0),(0,-1),(0,1)]:
                if grid[y+dy][x+dx] in [' ', 'S', 'G']:
                    wn += 1
            if wn == 1:
                dead_ends += 1
            elif wn == 3:
                junctions_3 += 1
            elif wn == 4:
                junctions_4 += 1

# Check BFS path from Start to Goal
q = collections.deque([(sx, sy, 0)])
visited = {(sx, sy)}
parent = {}
dist = -1
while q:
    cx, cy, d = q.popleft()
    if (cx, cy) == (gx, gy):
        dist = d
        break
    for dx, dy in [(-1,0),(1,0),(0,-1),(0,1)]:
        nx, ny = cx + dx, cy + dy
        if 0 <= nx < 39 and 0 <= ny < 39 and grid[ny][nx] in [' ', 'S', 'G'] and (nx, ny) not in visited:
            visited.add((nx, ny))
            parent[(nx, ny)] = (cx, cy)
            q.append((nx, ny, d + 1))

print(f"=== LEVEL 5 MAZE ANALYSIS ===")
print(f"Start: ({sx}, {sy}), Goal: ({gx}, {gy})")
print(f"Shortest path distance: {dist} moves")
print(f"Total walkable cells: {total_walkable}")
print(f"Dead ends: {dead_ends}")
print(f"3-way Junctions: {junctions_3}")
print(f"4-way Junctions: {junctions_4}")
print(f"Total Junctions: {junctions_3 + junctions_4}")

# Trace shortest path cells
path_cells = set()
curr = (gx, gy)
while curr != (sx, sy):
    path_cells.add(curr)
    curr = parent[curr]
path_cells.add((sx, sy))

print(f"Shortest path passes through {len(path_cells)} cells.")

# Print map
print("\n--- LEVEL 5 MAP STRING PREVIEW ---")
for y in range(39):
    print("".join(grid[y]))
