import sys
import collections
import random

W, H = 39, 39
grid = [['#' for _ in range(W)] for _ in range(H)]

def carve(x, y):
    grid[y][x] = ' '

def get_frontiers(x, y):
    f = []
    for dx, dy in [(0, 2), (2, 0), (0, -2), (-2, 0)]:
        nx, ny = x + dx, y + dy
        if 0 < nx < W-1 and 0 < ny < H-1 and grid[ny][nx] == '#':
            f.append((nx, ny, x, y))
    return f

# 1. Enforce Gates and Chamber enclosures FIRST
def enforce_wall(x, y):
    grid[y][x] = 'O' # Protected wall

# Seal North Chamber (Pedestal)
for x in range(15, 24): enforce_wall(x, 11); enforce_wall(x, 3)
for y in range(3, 12): enforce_wall(15, y); enforce_wall(23, y)
grid[11][19] = 'Y'

# Seal NE Chamber (Goal)
for x in range(27, 36): enforce_wall(x, 11); enforce_wall(x, 3)
for y in range(3, 12): enforce_wall(27, y); enforce_wall(35, y)
grid[11][31] = 'X'

# Seal East Chamber (Seal)
for y in range(15, 24): enforce_wall(27, y); enforce_wall(35, y)
for x in range(27, 36): enforce_wall(x, 15); enforce_wall(x, 23)
grid[19][27] = 'Z'

# 2. Generate perfect maze (spanning tree) on odd cells
carve(1, 1)
frontiers = get_frontiers(1, 1)

while frontiers:
    idx = random.randint(0, len(frontiers) - 1)
    fx, fy, px, py = frontiers.pop(idx)
    if grid[fy][fx] == '#':
        carve(fx, fy)
        carve(px + (fx - px) // 2, py + (fy - py) // 2)
        frontiers.extend(get_frontiers(fx, fy))

# 3. Add loops (density)
for _ in range(150):
    x = random.randrange(1, W-1)
    y = random.randrange(1, H-1)
    if grid[y][x] == '#':
        h_open = grid[y][x-1] == ' ' and grid[y][x+1] == ' '
        v_open = grid[y-1][x] == ' ' and grid[y+1][x] == ' '
        if h_open != v_open:
            carve(x, y)

# 4. Create chambers inner space
def make_chamber(cx, cy, rw, rh):
    for y in range(cy - rh, cy + rh + 1):
        for x in range(cx - rw, cx + rw + 1):
            grid[y][x] = ' '

make_chamber(19, 19, 3, 3) # Central Hub
make_chamber(7, 19, 2, 2)  # West Chamber (Wheel)
make_chamber(19, 7, 2, 2)  # North Chamber (Pedestal)
make_chamber(31, 19, 2, 2) # East Chamber (Seal)
make_chamber(31, 7, 2, 2)  # NE Chamber (Goal)
make_chamber(19, 31, 2, 2) # South Chamber (Start approach)

# 5. Set positions
start_pos = (19, 37)
wheel_pos = (7, 19)
pedestal_pos = (19, 7)
seal_pos = (31, 19)
goal_pos = (31, 7)
gate2_pos = (19, 11) # Blocks North
gate3_pos = (27, 19) # Blocks East
gate1_pos = (31, 11) # Blocks Goal

carve(19, 37)
carve(19, 36)
carve(19, 35)

# Place labels and gates
grid[start_pos[1]][start_pos[0]] = 'S'
grid[goal_pos[1]][goal_pos[0]] = 'G'
grid[gate2_pos[1]][gate2_pos[0]] = 'Y'
grid[gate3_pos[1]][gate3_pos[0]] = 'Z'
grid[gate1_pos[1]][gate1_pos[0]] = 'X'

# Convert protected walls back to normal walls
for y in range(H):
    for x in range(W):
        if grid[y][x] == 'O':
            grid[y][x] = '#'

# Ensure paths inside the gate exist
carve(19, 10); carve(19, 9)
carve(31, 10); carve(31, 9)
carve(28, 19); carve(29, 19)

# Ensure paths outside the gate exist to prevent inaccessible components
carve(19, 12); carve(19, 13)
carve(31, 12); carve(31, 13)
carve(26, 19); carve(25, 19)

# Analyzer
def get_neighbors(x, y, ignore_gates=False):
    n = []
    for dx, dy in [(0, 1), (1, 0), (0, -1), (-1, 0)]:
        nx, ny = x + dx, y + dy
        if 0 <= nx < W and 0 <= ny < H:
            if grid[ny][nx] != '#':
                if not ignore_gates:
                    if (nx, ny) in [gate1_pos, gate2_pos, gate3_pos]:
                        continue
                n.append((nx, ny))
    return n

def bfs(start, goal, ignore_gates=False):
    q = collections.deque([(start, 0)])
    visited = {start}
    while q:
        curr, dist = q.popleft()
        if curr == goal:
            return dist
        for nx, ny in get_neighbors(curr[0], curr[1], ignore_gates):
            if (nx, ny) not in visited:
                visited.add((nx, ny))
                q.append(((nx, ny), dist + 1))
    return -1

def analyze():
    walkable = 0
    junctions = 0
    dead_ends = 0
    
    for y in range(H):
        for x in range(W):
            if grid[y][x] != '#':
                walkable += 1
                n = len(get_neighbors(x, y, True))
                if n >= 3:
                    junctions += 1
                elif n == 1:
                    dead_ends += 1

    visited = set()
    components = 0
    for y in range(H):
        for x in range(W):
            if grid[y][x] != '#' and (x, y) not in visited:
                components += 1
                q = collections.deque([(x, y)])
                visited.add((x, y))
                while q:
                    cx, cy = q.popleft()
                    for nx, ny in get_neighbors(cx, cy, True):
                        if (nx, ny) not in visited:
                            visited.add((nx, ny))
                            q.append((nx, ny))

    d_sg_ignore = bfs(start_pos, goal_pos, True)
    d_sw = bfs(start_pos, wheel_pos, True)
    d_wp = bfs(wheel_pos, pedestal_pos, True)
    d_ps = bfs(pedestal_pos, seal_pos, True)
    d_sg = bfs(seal_pos, goal_pos, True)

    print(f"Final grid dimensions: {W}x{H}")
    print(f"Walkable cell count: {walkable}")
    print(f"Start coordinates: {start_pos}")
    print(f"Goal coordinates: {goal_pos}")
    print(f"Stone Wheel coordinates: {wheel_pos}")
    print(f"Sun Pedestal coordinates: {pedestal_pos}")
    print(f"Sanctuary Seal coordinates: {seal_pos}")
    print(f"Start->Goal distance (ignore gates): {d_sg_ignore}")
    print(f"Start->Wheel distance: {d_sw}")
    print(f"Wheel->Pedestal distance: {d_wp}")
    print(f"Pedestal->Seal distance: {d_ps}")
    print(f"Seal->Goal distance: {d_sg}")
    print(f"Number of dead ends: {dead_ends}")
    print(f"Number of major junctions: {junctions}")
    print(f"Number of disconnected components: {components}")

    d_start_wheel_real = bfs(start_pos, wheel_pos, False)
    print(f"Can reach Wheel initially? {'Yes' if d_start_wheel_real != -1 else 'No'}")
    d_start_ped_real = bfs(start_pos, pedestal_pos, False)
    print(f"Can reach Pedestal initially? {'Yes' if d_start_ped_real != -1 else 'No'}")
    d_start_goal_real = bfs(start_pos, goal_pos, False)
    print(f"Can reach Goal initially? {'Yes' if d_start_goal_real != -1 else 'No'}")

    print("\nMaze Topology:")
    for y in range(H):
        row = ""
        for x in range(W):
            if (x, y) == wheel_pos: row += '1'
            elif (x, y) == pedestal_pos: row += '2'
            elif (x, y) == seal_pos: row += '3'
            elif (x, y) == gate1_pos: row += 'X'
            elif (x, y) == gate2_pos: row += 'Y'
            elif (x, y) == gate3_pos: row += 'Z'
            else: row += grid[y][x]
        print(row)

if __name__ == '__main__':
    analyze()
