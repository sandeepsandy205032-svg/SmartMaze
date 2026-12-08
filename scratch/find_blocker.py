import collections

def find_blocker():
    grid = build_perfect_l7_spiral()
    start_pos = (1, 37)
    goal_pos = (19, 19)

    q = collections.deque([(start_pos[0], start_pos[1], 0)])
    visited = {start_pos}

    while q:
        cx, cy, d = q.popleft()
        if (cx, cy) == goal_pos:
            print(f"REACHED GOAL in {d} moves!")
            return
        for dx, dy in [(-1,0), (1,0), (0,-1), (0,1)]:
            nx, ny = cx + dx, cy + dy
            if 0 <= nx < 39 and 0 <= ny < 39 and grid[ny][nx] != '#' and (nx, ny) not in visited:
                visited.add((nx, ny))
                q.append((nx, ny, d + 1))

    # Print reachable grid map
    for y in range(39):
        line = ""
        for x in range(39):
            if (x, y) == start_pos: line += 'S'
            elif (x, y) == goal_pos: line += 'G'
            elif (x, y) in visited: line += '.'
            else: line += grid[y][x]
        print(line)

from generate_l7_spiral import build_perfect_l7_spiral
find_blocker()
