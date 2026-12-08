from generate_l7_spiral import build_perfect_l7_spiral
import collections

maze_lines = build_perfect_l7_spiral()

cpp_ascii_lines = []
for line in maze_lines:
    cpp_ascii_lines.append(f'"{line}\\n"')

cpp_maze_data = "\n".join(cpp_ascii_lines)

# Verify BFS solver on the generated maze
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
        if 0 <= nx < 39 and 0 <= ny < 39 and maze_lines[ny][nx] != '#' and (nx, ny) not in visited:
            visited.add((nx, ny))
            q.append((nx, ny, d + 1))

print(f"Start: {start_pos}, Goal: {goal_pos}")
print(f"Path distance: {dist} moves")
print(f"Total walkable cells: {len(visited)}")
print("\n--- C++ MAZE STRING FORMAT ---")
print(cpp_maze_data[:300] + "...\n")
