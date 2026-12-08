import collections

def build_perfect_l7_spiral():
    W, H = 39, 39
    grid = [['#' for _ in range(W)] for _ in range(H)]
    
    # 1. Carve all walkable corridor cells on odd coordinates
    for y in range(1, 38):
        for x in range(1, 38):
            grid[y][x] = ' '
            
    # 2. Concentric square wall rings at r=1..9 (even coordinates)
    for r in range(1, 10):
        w_min = 2 * r
        w_max = 38 - 2 * r
        for x in range(w_min, w_max + 1):
            grid[w_min][x] = '#'
            grid[w_max][x] = '#'
        for y in range(w_min, w_max + 1):
            grid[y][w_min] = '#'
            grid[y][w_max] = '#'

    # 3. Carve spiral transitions connecting Ring 0 all the way into Ring 9 (center core)
    # Gaps in ring walls at alternating locations to build a genuine spiral structure with multiple loops!
    grid[2][19] = ' '   # ring 1 top
    grid[19][34] = ' '  # ring 2 right
    grid[32][19] = ' '  # ring 3 bottom
    grid[19][6] = ' '   # ring 4 left
    grid[10][19] = ' '  # ring 5 top
    grid[19][26] = ' '  # ring 6 right
    grid[24][19] = ' '  # ring 7 bottom
    grid[19][14] = ' '  # ring 8 left
    grid[18][19] = ' '  # ring 9 top -> core entrance!

    # Also clear vertical corridor connections through inner wall rings
    grid[4][19] = ' '
    grid[6][19] = ' '
    grid[8][19] = ' '
    grid[12][19] = ' '
    grid[14][19] = ' '
    grid[16][19] = ' '

    # 4. Add decision junctions (extra wall gaps between rings) so the player can choose routes & evade hunters
    extra_passages = [
        (2, 9), (2, 29), (36, 9), (36, 29),
        (9, 2), (29, 2), (9, 36), (29, 36),
        (6, 13), (6, 25), (32, 13), (32, 25),
        (13, 6), (25, 6), (13, 32), (25, 32),
        (10, 15), (10, 23), (28, 15), (28, 23),
        (15, 10), (23, 10), (15, 28), (23, 28),
        (14, 17), (14, 21), (24, 17), (24, 21),
        (17, 14), (21, 14), (17, 24), (21, 24)
    ]
    for x, y in extra_passages:
        grid[y][x] = ' '

    # 5. Set Start S at outer spiral (1, 37) and Goal G at inner spiral center (19, 19)
    grid[37][1] = 'S'
    grid[19][19] = 'G'

    return ["".join(row) for row in grid]

maze = build_perfect_l7_spiral()
start_pos = (1, 37)
goal_pos = (19, 19)

q = collections.deque([(start_pos[0], start_pos[1], 0)])
visited = {start_pos}
dist = -1

while q:
    cx, cy, d = q.popleft()
    if (cx, cy) == goal_pos:
        dist = d
        break
    for dx, dy in [(-1,0), (1,0), (0,-1), (0,1)]:
        nx, ny = cx + dx, cy + dy
        if 0 <= nx < 39 and 0 <= ny < 39 and maze[ny][nx] != '#' and (nx, ny) not in visited:
            visited.add((nx, ny))
            q.append((nx, ny, d + 1))

print(f"Start: {start_pos}, Goal: {goal_pos}")
print(f"Shortest path distance from S to G: {dist} moves")
print(f"Total reachable cells: {len(visited)}")
