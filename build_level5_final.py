import collections
import random

def create_level5_complete():
    grid = [['~' for _ in range(39)] for _ in range(39)]
    
    # 1. Outer Heart Silhouette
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
    
    # Taper bottom tip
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

    random.seed(12345)
    
    walkable = set()
    stack = [start_pos]
    walkable.add(start_pos)
    
    # Standard maze generation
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

    # Add extra dead-ends (spurs)
    inner_walls = [p for p in valid_inner if p not in walkable]
    random.shuffle(inner_walls)
    
    for x, y in inner_walls:
        w_adj = 0
        for dx, dy in [(-1,0),(1,0),(0,-1),(0,1)]:
            if (x+dx, y+dy) in walkable:
                w_adj += 1
        if w_adj == 1 and random.random() < 0.92:
            walkable.add((x, y))
        elif w_adj >= 2 and random.random() < 0.15:
            walkable.add((x, y))

    # Connect Goal
    walkable.add(goal_pos)
    walkable.add((goal_pos[0], goal_pos[1] + 1))
    walkable.add((goal_pos[0] - 1, goal_pos[1]))
    walkable.add((goal_pos[0] + 1, goal_pos[1]))

    for x, y in walkable:
        grid[y][x] = ' '

    grid[start_pos[1]][start_pos[0]] = 'S'
    grid[goal_pos[1]][goal_pos[0]] = 'G'

    # Stats calculation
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

    # Check BFS path from S to G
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

    print(f"=== LEVEL 5 FINAL MAZE STATS ===")
    print(f"Start: {start_pos}, Goal: {goal_pos}")
    print(f"BFS Reachable: {dist != -1}, Shortest Distance: {dist} moves")
    print(f"Walkable Cells: {total_w}")
    print(f"Dead Ends: {dead_ends}")
    print(f"3-Way Junctions: {j3}")
    print(f"4-Way Junctions: {j4}")
    print(f"Total Junctions: {j3 + j4}")

    # Define 10 Deterministic Mirror Zones (bounding boxes)
    mirror_zones = [
        # Zone 1: FULL MIRROR — Lower Heart Corridor (x:17..21, y:27..30)
        {"id": 1, "type": 1, "minX": 17, "minY": 27, "maxX": 21, "maxY": 30},
        
        # Zone 2: HORIZONTAL MIRROR — Left Lower Wing (x:7..12, y:20..24)
        {"id": 2, "type": 2, "minX": 7, "minY": 20, "maxX": 12, "maxY": 24},
        
        # Zone 3: VERTICAL MIRROR — Right Lower Wing (x:26..31, y:20..24)
        {"id": 3, "type": 3, "minX": 26, "minY": 20, "maxX": 31, "maxY": 24},
        
        # Zone 4: FULL MIRROR — Left Mid Labyrinth (x:5..10, y:13..17)
        {"id": 4, "type": 1, "minX": 5, "minY": 13, "maxX": 10, "maxY": 17},
        
        # Zone 5: HORIZONTAL MIRROR — Right Mid Labyrinth (x:28..33, y:13..17)
        {"id": 5, "type": 2, "minX": 28, "minY": 13, "maxX": 33, "maxY": 17},
        
        # Zone 6: VERTICAL MIRROR — Left Top Lobe (x:7..12, y:5..9)
        {"id": 6, "type": 3, "minX": 7, "minY": 5, "maxX": 12, "maxY": 9},
        
        # Zone 7: FULL MIRROR — Right Top Lobe (x:26..31, y:5..9)
        {"id": 7, "type": 1, "minX": 26, "minY": 5, "maxX": 31, "maxY": 9},
        
        # Zone 8: HORIZONTAL MIRROR — Central Chamber Ring (x:14..24, y:16..18)
        {"id": 8, "type": 2, "minX": 14, "minY": 16, "maxX": 24, "maxY": 18},
        
        # Zone 9: VERTICAL MIRROR — Central Core Approach (x:15..23, y:7..9)
        {"id": 9, "type": 3, "minX": 15, "minY": 7, "maxX": 23, "maxY": 9},

        # Zone 10: FULL MIRROR — Inner Goal Chamber Entrance (x:18..20, y:12..14)
        {"id": 10, "type": 1, "minX": 18, "minY": 12, "maxX": 20, "maxY": 14},
    ]

    # Format ASCII map as C++ string
    ascii_rows = []
    for y in range(39):
        ascii_rows.append('"' + "".join(grid[y]) + '\\n"')
    
    cpp_maze = "\n".join(ascii_rows)
    
    return grid, cpp_maze, mirror_zones

grid, cpp_maze, mirror_zones = create_level5_complete()

with open("level5_generated.txt", "w") as f:
    f.write(cpp_maze)
    f.write("\n\n// Mirror Zones:\n")
    for z in mirror_zones:
        f.write(f"{{ {z['id']}, MirrorZoneType::{( 'FULL' if z['type']==1 else 'HORIZONTAL' if z['type']==2 else 'VERTICAL' )}, {z['minX']}, {z['minY']}, {z['maxX']}, {z['maxY']} }},\n")

print("\nLevel 5 C++ configuration written to level5_generated.txt")
