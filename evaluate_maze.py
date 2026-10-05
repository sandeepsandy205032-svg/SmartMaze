from collections import deque

with open('l3_new_map.txt') as f:
    lines = [list(line.strip('\n')) for line in f]

H = len(lines)
W = len(lines[0])

start_node = None
goal_node = None
walkable = set()
for r in range(H):
    for c in range(W):
        if lines[r][c] in ' SG':
            walkable.add((r, c))
            if lines[r][c] == 'S':
                start_node = (r, c)
            elif lines[r][c] == 'G':
                goal_node = (r, c)

dead_ends = 0
for r, c in walkable:
    neighbors = 0
    for dr, dc in [(-1,0), (1,0), (0,-1), (0,1)]:
        if (r+dr, c+dc) in walkable:
            neighbors += 1
    if neighbors == 1 and (r, c) not in (start_node, goal_node):
        dead_ends += 1

q = deque([(start_node, 0)])
seen = {start_node}
dist = -1
while q:
    curr, d = q.popleft()
    if curr == goal_node:
        dist = d
        break
    for dr, dc in [(-1,0), (1,0), (0,-1), (0,1)]:
        nr, nc = curr[0]+dr, curr[1]+dc
        if (nr, nc) in walkable and (nr, nc) not in seen:
            seen.add((nr, nc))
            q.append(((nr, nc), d+1))

print(f"Shortest path to goal: {dist}")
print(f"Number of dead ends: {dead_ends}")
print(f"Total walkable cells: {len(walkable)}")
