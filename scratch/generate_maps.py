import collections

def check_map(ascii_str, name):
    lines = [l.strip('\r') for l in ascii_str.strip('\n').split('\n')]
    h = len(lines)
    w = len(lines[0])
    print(f"Map {name}: {w}x{h}")
    start = None
    goal = None
    for y in range(h):
        for x in range(w):
            if lines[y][x] == 'S':
                start = (x, y)
            elif lines[y][x] == 'G':
                goal = (x, y)
    print(f"  Start: {start}, Goal: {goal}")
    if not start or not goal:
        print("  ERROR: Missing Start or Goal!")
        return False
    
    # BFS
    q = collections.deque([start])
    visited = {start}
    while q:
        cx, cy = q.popleft()
        if (cx, cy) == goal:
            print("  REACHABLE! BFS Path found.")
            return True
        for dx, dy in [(-1,0), (1,0), (0,-1), (0,1)]:
            nx, ny = cx + dx, cy + dy
            if 0 <= nx < w and 0 <= ny < h:
                if lines[ny][nx] != '#' and (nx, ny) not in visited:
                    visited.add((nx, ny))
                    q.append((nx, ny))
    print("  ERROR: Goal NOT reachable via BFS!")
    return False

# ============================================================================
# LEVEL 8 — NESTED DIAMOND
# ============================================================================
def create_level8():
    grid = [['#' for _ in range(39)] for _ in range(39)]
    # Outer border walls at y=0, y=38, x=0, x=38
    # Outer walkable ring
    for x in range(1, 38):
        grid[1][x] = ' '
        grid[37][x] = ' '
    for y in range(1, 38):
        grid[y][1] = ' '
        grid[y][37] = ' '

    # Concentric Diamond Rings: ring depths 5, 9, 13, 17
    for ring in [5, 9, 13, 17]:
        for x in range(ring, 39 - ring):
            grid[ring][x] = ' '
            grid[39 - 1 - ring][x] = ' '
        for y in range(ring, 39 - ring):
            grid[y][ring] = ' '
            grid[y][39 - 1 - ring] = ' '

    # Cross avenues connecting rings
    for y in range(1, 38):
        grid[y][19] = ' '
    for x in range(1, 38):
        grid[19][x] = ' '

    # Diagonal Diamond corridors
    for i in range(3, 36):
        # Create diamond shape paths
        dx = abs(19 - i)
        dy = 18 - dx
        if 1 <= 19 - dy < 38 and 1 <= i < 38:
            grid[19 - dy][i] = ' '
            grid[19 + dy][i] = ' '

    # Set Start & Goal
    grid[37][1] = 'S'
    grid[19][19] = 'G'
    return "\n".join("".join(row) for row in grid)

# ============================================================================
# LEVEL 9 — HEXAGON / RING (DUAL WORLD A & B)
# ============================================================================
def create_level9_worldA():
    grid = [['#' for _ in range(39)] for _ in range(39)]
    # Outer ring
    for x in range(1, 38):
        grid[1][x] = ' '
        grid[37][x] = ' '
    for y in range(1, 38):
        grid[y][1] = ' '
        grid[y][37] = ' '

    # Hexagonal / Concentric Rings at 7, 13, 17
    for ring in [7, 13, 17]:
        for x in range(ring, 39 - ring):
            grid[ring][x] = ' '
            grid[39 - 1 - ring][x] = ' '
        for y in range(ring, 39 - ring):
            grid[y][ring] = ' '
            grid[y][39 - 1 - ring] = ' '

    # World A Primary Connectors (Vertical open, Horizontal blocked in some sectors)
    for y in range(1, 38):
        grid[y][19] = ' '
    for x in range(7, 33):
        grid[19][x] = ' '

    grid[37][1] = 'S'
    grid[19][19] = 'G'
    return "\n".join("".join(row) for row in grid)

def create_level9_worldB():
    grid = [['#' for _ in range(39)] for _ in range(39)]
    # Outer ring
    for x in range(1, 38):
        grid[1][x] = ' '
        grid[37][x] = ' '
    for y in range(1, 38):
        grid[y][1] = ' '
        grid[y][37] = ' '

    # Hexagonal / Concentric Rings at 5, 11, 15
    for ring in [5, 11, 15]:
        for x in range(ring, 39 - ring):
            grid[ring][x] = ' '
            grid[39 - 1 - ring][x] = ' '
        for y in range(ring, 39 - ring):
            grid[y][ring] = ' '
            grid[y][39 - 1 - ring] = ' '

    # World B Alternate Connectors (Horizontal open, Vertical alternate)
    for x in range(1, 38):
        grid[19][x] = ' '
    for y in range(5, 35):
        grid[y][19] = ' '

    grid[37][1] = 'S'
    grid[19][19] = 'G'
    return "\n".join("".join(row) for row in grid)

# ============================================================================
# LEVEL 10 — CONCENTRIC FORTRESS (DUAL WORLD A & B)
# ============================================================================
def create_level10_worldA():
    grid = [['#' for _ in range(39)] for _ in range(39)]
    # Fortress Outer Walls & Corridors
    for x in range(1, 38):
        grid[1][x] = ' '
        grid[37][x] = ' '
    for y in range(1, 38):
        grid[y][1] = ' '
        grid[y][37] = ' '

    # Concentric Fortress Rings at 4, 8, 12, 16
    for ring in [4, 8, 12, 16]:
        for x in range(ring, 39 - ring):
            grid[ring][x] = ' '
            grid[39 - 1 - ring][x] = ' '
        for y in range(ring, 39 - ring):
            grid[y][ring] = ' '
            grid[y][39 - 1 - ring] = ' '

    # Connectors
    for y in range(1, 38):
        grid[y][19] = ' '
    for x in range(1, 38):
        grid[19][x] = ' '

    grid[37][1] = 'S'
    grid[19][19] = 'G'
    return "\n".join("".join(row) for row in grid)

def create_level10_worldB():
    grid = [['#' for _ in range(39)] for _ in range(39)]
    # Fortress Outer Walls & Corridors
    for x in range(1, 38):
        grid[1][x] = ' '
        grid[37][x] = ' '
    for y in range(1, 38):
        grid[y][1] = ' '
        grid[y][37] = ' '

    # Concentric Fortress Rings at 6, 10, 14, 17
    for ring in [6, 10, 14, 17]:
        for x in range(ring, 39 - ring):
            grid[ring][x] = ' '
            grid[39 - 1 - ring][x] = ' '
        for y in range(ring, 39 - ring):
            grid[y][ring] = ' '
            grid[y][39 - 1 - ring] = ' '

    # Connectors
    for y in range(1, 38):
        grid[y][19] = ' '
    for x in range(1, 38):
        grid[19][x] = ' '

    grid[37][1] = 'S'
    grid[19][19] = 'G'
    return "\n".join("".join(row) for row in grid)

l8 = create_level8()
l9a = create_level9_worldA()
l9b = create_level9_worldB()
l10a = create_level10_worldA()
l10b = create_level10_worldB()

check_map(l8, "L8")
check_map(l9a, "L9 World A")
check_map(l9b, "L9 World B")
check_map(l10a, "L10 World A")
check_map(l10b, "L10 World B")
