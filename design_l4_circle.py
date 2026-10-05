import random
from collections import deque

H, W = 39, 39
R = 19

# Create circular mask
mask = [[False]*W for _ in range(H)]
for r in range(H):
    for c in range(W):
        # use slightly smaller radius for strict circle
        if (r - R)**2 + (c - R)**2 <= 18**2:
            mask[r][c] = True

grid = [['~' if not mask[r][c] else '#' for c in range(W)] for r in range(H)]

# Generate maze using DFS
cells = []
for r in range(1, H, 2):
    for c in range(1, W, 2):
        if mask[r][c]:
            cells.append((r, c))

start_cell = None
goal_cell = None
# Find start (bottom) and goal (top)
for r in range(H-1, -1, -1):
    if mask[r][19] and (r%2 != 0):
        start_cell = (r, 19)
        break
for r in range(H):
    if mask[r][19] and (r%2 != 0):
        goal_cell = (r, 19)
        break

stack = [start_cell]
visited = {start_cell}
grid[start_cell[0]][start_cell[1]] = ' '

while stack:
    r, c = stack[-1]
    neighbors = []
    for dr, dc in [(-2, 0), (2, 0), (0, -2), (0, 2)]:
        nr, nc = r + dr, c + dc
        if 0 <= nr < H and 0 <= nc < W and mask[nr][nc] and (nr, nc) not in visited:
            neighbors.append((nr, nc, r + dr//2, c + dc//2))
    
    if neighbors:
        nr, nc, wr, wc = random.choice(neighbors)
        visited.add((nr, nc))
        grid[nr][nc] = ' '
        grid[wr][wc] = ' '
        stack.append((nr, nc))
    else:
        stack.pop()

# Add loops to create multiple paths
walls_to_remove = []
for r in range(1, H-1):
    for c in range(1, W-1):
        if mask[r][c] and grid[r][c] == '#':
            if grid[r-1][c] == ' ' and grid[r+1][c] == ' ' and grid[r][c-1] == '#' and grid[r][c+1] == '#':
                walls_to_remove.append((r, c))
            elif grid[r][c-1] == ' ' and grid[r][c+1] == ' ' and grid[r-1][c] == '#' and grid[r+1][c] == '#':
                walls_to_remove.append((r, c))

random.shuffle(walls_to_remove)
num_loops = len(walls_to_remove) // 3  # Add many loops
for i in range(num_loops):
    r, c = walls_to_remove[i]
    grid[r][c] = ' '

grid[start_cell[0]][start_cell[1]] = 'S'
grid[goal_cell[0]][goal_cell[1]] = 'G'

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

# We want to add commitment zones
# A commitment zone is defined by (trigger, closure)
# For a cell C and adjacent cell T, if moving C -> T, C becomes '#'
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
    
    # Try finding an adjacent trigger pos
    r, c = closure_pos
    valid_triggers = []
    for dr, dc in [(-1,0), (1,0), (0,-1), (0,1)]:
        nr, nc = r+dr, c+dc
        if grid[nr][nc] in ' G':
            valid_triggers.append((nr, nc))
    
    if not valid_triggers: continue
    
    trigger_pos = random.choice(valid_triggers)
    
    # Simulate closing it
    orig = grid[r][c]
    grid[r][c] = '#'
    
    # Ensure from trigger we can reach Goal
    if get_reachable(grid, trigger_pos):
        # Ensure from Start we can still reach trigger OR Goal (closure shouldn't break whole maze if not triggered)
        if get_reachable(grid, start_cell):
            commitment_zones.append((trigger_pos, closure_pos))
            # keep it closed in our test graph to ensure combinations are valid!
            # By keeping it closed, we ensure that ALL commitment zones can be triggered safely.
        else:
            grid[r][c] = orig
    else:
        grid[r][c] = orig

# Revert closures to ' ' for the final maze string
for t, c in commitment_zones:
    grid[c[0]][c[1]] = ' '

# Print output for C++
cpp_lines = []
for r in range(H):
    cpp_lines.append('"' + "".join(grid[r]) + '\\n"')

print("Maze string:")
print("\n".join(cpp_lines))

print("\nCommitment zones:")
for i, (t, c) in enumerate(commitment_zones):
    print(f"{{ {i+1}, {{{t[1]}, {t[0]}}}, {{{c[1]}, {c[0]}}} }},")

