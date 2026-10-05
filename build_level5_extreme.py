import collections
import random

def create_extreme_heart_maze():
    grid = [['~' for _ in range(39)] for _ in range(39)]
    
    # 1. Outer Heart Silhouette (39x39)
    for y in range(39):
        for x in range(39):
            nx = (x - 19.0) / 13.5
            ny = -(y - 15.5) / 13.0 + 0.1
            val = (nx**2 + ny**2 - 1)**3 - (nx**2) * (ny**3)
            if val <= 0.05:
                grid[y][x] = '#'
                
    # V-notch top dip
    grid[2][19] = '~'
    grid[3][19] = '~'
    grid[4][19] = '~'
    grid[5][19] = '~'
    grid[6][19] = '~'
    
    # Taper bottom tip smoothly to row 35
    grid[31][19] = '#'
    grid[32][19] = '#'
    grid[33][19] = '#'
    grid[34][19] = '#'

    valid_inner = set()
    for y in range(1, 38):
        for x in range(1, 38):
            if grid[y][x] == '#':
                bordering_void = False
                for dx, dy in [(-1,0),(1,0),(0,-1),(0,1)]:
                    nx, ny = x+dx, y+dy
                    if nx < 0 or nx >= 39 or ny < 0 or ny >= 39 or grid[ny][nx] == '~':
                        bordering_void = True
                        break
                if not bordering_void:
                    valid_inner.add((x, y))

    start_pos = (19, 33)
    goal_pos = (19, 11)
    
    valid_inner.add(start_pos)
    valid_inner.add((19, 32))
    valid_inner.add(goal_pos)

    best_seed = None
    best_stats = None
    best_grid = None
    max_score = -1

    for seed in range(1, 2000):
        random.seed(seed)
        walkable = set()
        stack = [start_pos]
        walkable.add(start_pos)
        
        # DFS maze generation on valid_inner
        while stack:
            cx, cy = stack[-1]
            neighbors = []
            for dx, dy in [(-2,0),(2,0),(0,-2),(0,2)]:
                nx, ny = cx + dx, cy + dy
                mx, my = cx + dx//2, cy + dy//2
                if (nx, ny) in valid_inner and (nx, ny) not in walkable and (mx, my) in valid_inner:
                    neighbors.append((nx, ny, mx, my))
            if neighbors:
                nx, ny, mx, my = random.choice(neighbors)
                walkable.add((mx, my))
                walkable.add((nx, ny))
                stack.append((nx, ny))
            else:
                stack.pop()

        # Add extra dead-ends & loops
        inner_walls = [p for p in valid_inner if p not in walkable]
        random.shuffle(inner_walls)
        
        for x, y in inner_walls:
            w_adj = 0
            for dx, dy in [(-1,0),(1,0),(0,-1),(0,1)]:
                if (x+dx, y+dy) in walkable:
                    w_adj += 1
            if w_adj == 1 and random.random() < 0.96:
                walkable.add((x, y))
            elif w_adj >= 2 and random.random() < 0.10:
                walkable.add((x, y))

        # Connect Goal
        walkable.add(goal_pos)
        walkable.add((goal_pos[0], goal_pos[1] + 1))
        walkable.add((goal_pos[0] - 1, goal_pos[1]))
        walkable.add((goal_pos[0] + 1, goal_pos[1]))

        # Calculate path distance
        q = collections.deque([(start_pos[0], start_pos[1], 0)])
        vis = {start_pos}
        dist = -1
        while q:
            cx, cy, d = q.popleft()
            if (cx, cy) == goal_pos:
                dist = d
                break
            for dx, dy in [(-1,0),(1,0),(0,-1),(0,1)]:
                nx, ny = cx+dx, cy+dy
                if (nx, ny) in walkable and (nx, ny) not in vis:
                    vis.add((nx, ny))
                    q.append((nx, ny, d+1))

        if dist < 90:
            continue

        total_w = len(walkable)
        dead_ends = 0
        j3 = 0
        j4 = 0
        for x, y in walkable:
            n = 0
            for dx, dy in [(-1,0),(1,0),(0,-1),(0,1)]:
                if (x+dx, y+dy) in walkable:
                    n += 1
            if n == 1 and (x, y) != start_pos:
                dead_ends += 1
            elif n == 3:
                j3 += 1
            elif n == 4:
                j4 += 1

        score = dist * 2 + dead_ends * 3 + (j3 + j4) * 2
        if score > max_score:
            max_score = score
            best_seed = seed
            best_stats = (dist, total_w, dead_ends, j3, j4)
            print(f"NEW BEST SEED {seed}: Distance={dist}, Walkable={total_w}, DeadEnds={dead_ends}, Junctions={j3+j4} (Score={score})")
            
            cand_grid = [row[:] for row in grid]
            for x, y in walkable:
                cand_grid[y][x] = ' '
            cand_grid[start_pos[1]][start_pos[0]] = 'S'
            cand_grid[goal_pos[1]][goal_pos[0]] = 'G'
            best_grid = cand_grid

    ascii_rows = []
    for y in range(39):
        ascii_rows.append('"' + "".join(best_grid[y]) + '\\n"')
    
    cpp_maze = "\n".join(ascii_rows)
    
    with open("level5_extreme_generated.txt", "w") as f:
        f.write(cpp_maze)

    print(f"\nFinal Chosen Seed {best_seed}: {best_stats}")
    print("Extreme Level 5 Map written to level5_extreme_generated.txt")

create_extreme_heart_maze()
