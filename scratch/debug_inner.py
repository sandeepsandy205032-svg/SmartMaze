from generate_l7_spiral import build_perfect_l7_spiral
import collections

maze = build_perfect_l7_spiral()
start_pos = (1, 37)

q = collections.deque([(start_pos[0], start_pos[1], 0)])
visited = {start_pos}

while q:
    cx, cy, d = q.popleft()
    for dx, dy in [(-1,0), (1,0), (0,-1), (0,1)]:
        nx, ny = cx + dx, cy + dy
        if 0 <= nx < 39 and 0 <= ny < 39 and maze[ny][nx] != '#' and (nx, ny) not in visited:
            visited.add((nx, ny))
            q.append((nx, ny, d + 1))

print("Center grid view (x=14..24, y=14..24):")
for y in range(14, 25):
    line = f"y={y:02d} "
    for x in range(14, 25):
        if (x, y) == (19, 19): line += 'G'
        elif (x, y) in visited: line += '.'
        else: line += maze[y][x]
    print(line)
