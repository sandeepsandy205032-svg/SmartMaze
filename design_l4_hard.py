import random
from collections import deque

H, W = 39, 39
R = 19

# Create circular mask
mask = [[False]*W for _ in range(H)]
for r in range(H):
    for c in range(W):
        if (r - R)**2 + (c - R)**2 <= 18**2:
            mask[r][c] = True

# Start with all walls
grid = [['~' if not mask[r][c] else '#' for c in range(W)] for r in range(H)]

# Generate maze using randomized DFS with high branching
cells = []
for r in range(1, H, 2):
    for c in range(1, W, 2):
        if mask[r][c]:
            cells.append((r, c))

start_cell = None
goal_cell = None
for r in range(H-1, -1, -1):
    if mask[r][19] and (r%2 != 0):
        start_cell = (r, 19)
        break
for r in range(H):
    if mask[r][19] and (r%2 != 0):
        goal_cell = (r, 19)
        break

# Custom DFS to encourage branching
stack = [start_cell]
visited = {start_cell}
grid[start_cell[0]][start_cell[1]] = ' '

while stack:
    # 30% chance to pick a random cell from stack instead of the most recent one (Prim-like behavior)
    if random.random() < 0.3:
        idx = random.randint(0, len(stack)-1)
        r, c = stack[idx]
        stack[idx], stack[-1] = stack[-1], stack[idx]
    
    r, c = stack[-1]
    neighbors = []
    for dr, dc in [(-2, 0), (2, 0), (0, -2), (0, 2)]:
        nr, nc = r + dr, c + dc
        if 0 <= nr < H and 0 <= nc < W and mask[nr][nc] and (nr, nc) not in visited:
            neighbors.append((nr, nc, r + dr//2, c + dc//2))
    
    if neighbors:
        # Heavily randomize choice to create branches
        nr, nc, wr, wc = random.choice(neighbors)
        visited.add((nr, nc))
        grid[nr][nc] = ' '
        grid[wr][wc] = ' '
        stack.append((nr, nc))
    else:
        stack.pop()

# Add loops (at least 30)
walls_to_remove = []
for r in range(1, H-1):
    for c in range(1, W-1):
        if mask[r][c] and grid[r][c] == '#':
            if grid[r-1][c] == ' ' and grid[r+1][c] == ' ' and grid[r][c-1] == '#' and grid[r][c+1] == '#':
                walls_to_remove.append((r, c))
            elif grid[r][c-1] == ' ' and grid[r][c+1] == ' ' and grid[r-1][c] == '#' and grid[r+1][c] == '#':
                walls_to_remove.append((r, c))

random.shuffle(walls_to_remove)
for i in range(min(40, len(walls_to_remove))):
    r, c = walls_to_remove[i]
    grid[r][c] = ' '

grid[start_cell[0]][start_cell[1]] = 'S'
grid[goal_cell[0]][goal_cell[1]] = 'G'

# Commitment zones
def get_reachable(g, start):
    q = deque([start])
    seen = {start}
    while q:
        curr = q.popleft()
        if g[curr[0]][curr[1]] == 'G': return True
        for dr, dc in [(-1,0), (1,0), (0,-1), (0,1)]:
            nr, nc = curr[0]+dr, curr[1]+dc
            if g[nr][nc] in ' SG' and (nr, nc) not in seen:
                seen.add((nr, nc))
                q.append((nr, nc))
    return False

commitment_zones = []
walkable = []
for r in range(1, H-1):
    for c in range(1, W-1):
        if grid[r][c] == ' ' and (r,c) not in (start_cell, goal_cell):
            walkable.append((r,c))

random.shuffle(walkable)

for closure_pos in walkable:
    if len(commitment_zones) >= 12:
        break
    
    r, c = closure_pos
    valid_triggers = []
    for dr, dc in [(-1,0), (1,0), (0,-1), (0,1)]:
        nr, nc = r+dr, c+dc
        if grid[nr][nc] in ' G':
            valid_triggers.append((nr, nc))
    
    if not valid_triggers: continue
    trigger_pos = random.choice(valid_triggers)
    
    orig = grid[r][c]
    grid[r][c] = '#'
    
    if get_reachable(grid, trigger_pos):
        if get_reachable(grid, start_cell):
            commitment_zones.append((trigger_pos, closure_pos))
        else:
            grid[r][c] = orig
    else:
        grid[r][c] = orig

for t, c in commitment_zones:
    grid[c[0]][c[1]] = ' '

# Complexity Check
walkable_count = sum(row.count(' ') + row.count('S') + row.count('G') for row in grid)
dead_ends = 0
junctions = 0
for r in range(1, H-1):
    for c in range(1, W-1):
        if grid[r][c] in ' SG':
            exits = 0
            for dr, dc in [(-1,0), (1,0), (0,-1), (0,1)]:
                if grid[r+dr][c+dc] in ' SG': exits += 1
            if exits == 1: dead_ends += 1
            elif exits >= 3: junctions += 1

print(f"Stats: Walkable={walkable_count}, Dead Ends={dead_ends}, Junctions={junctions}, Commitments={len(commitment_zones)}")

cpp_lines = []
for r in range(H):
    cpp_lines.append('"' + "".join(grid[r]) + '\\n"')

with open('level4_generated.txt', 'w') as f:
    f.write("\n".join(cpp_lines) + "\n\n")
    for i, (t, c) in enumerate(commitment_zones):
        f.write(f"{{ {i+1}, {{{t[1]}, {t[0]}}}, {{{c[1]}, {c[0]}}} }},\n")

print("Saved to level4_generated.txt")
