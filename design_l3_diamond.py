import random
from collections import deque

original_l3 = """~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
~~~~~~~~~~~~~~~~~~~#~~~~~~~~~~~~~~~~~~~
~~~~~~~~~~~~~~~~~~#G#~~~~~~~~~~~~~~~~~~
~~~~~~~~~~~~~~~~~## ##~~~~~~~~~~~~~~~~~
~~~~~~~~~~~~~~~~#     #~~~~~~~~~~~~~~~~
~~~~~~~~~~~~~~~###### ##~~~~~~~~~~~~~~~
~~~~~~~~~~~~~~#     #   #~~~~~~~~~~~~~~
~~~~~~~~~~~~~###### ##  ##~~~~~~~~~~~~~
~~~~~~~~~~~~#   #       # #~~~~~~~~~~~~
~~~~~~~~~~~##   ### ###   ##~~~~~~~~~~~
~~~~~~~~~~#         # #     #~~~~~~~~~~
~~~~~~~~~###  # ###   # # ####~~~~~~~~~
~~~~~~~~# #   #               #~~~~~~~~
~~~~~~~## ###   ##### ### # # ##~~~~~~~
~~~~~~#             #           #~~~~~~
~~~~~######## # ### #  #   ## # ##~~~~~
~~~~#   #   #               #     #~~~~
~~~###    # #  ##   # # #   # ######~~~
~~#         #           #           #~~
~~~#######  # # ###  ####  # ## ####~~~
~~~~#                 #       #   #~~~~
~~~~~###### # ## ##   # # # # # ##~~~~~
~~~~~~#     # #         #     # #~~~~~~
~~~~~~~## # ### ### # # # #  ###~~~~~~~
~~~~~~~~#   #   # #   #   #   #~~~~~~~~
~~~~~~~~~## # ### #   ########~~~~~~~~~
~~~~~~~~~~# # #             #~~~~~~~~~~
~~~~~~~~~~~####   # # ##  ##~~~~~~~~~~~
~~~~~~~~~~~~#     # # #   #~~~~~~~~~~~~
~~~~~~~~~~~~~### ##   # ##~~~~~~~~~~~~~
~~~~~~~~~~~~~~#         #~~~~~~~~~~~~~~
~~~~~~~~~~~~~~~###  ####~~~~~~~~~~~~~~~
~~~~~~~~~~~~~~~~#     #~~~~~~~~~~~~~~~~
~~~~~~~~~~~~~~~~~## ##~~~~~~~~~~~~~~~~~
~~~~~~~~~~~~~~~~~~#S#~~~~~~~~~~~~~~~~~~
~~~~~~~~~~~~~~~~~~~#~~~~~~~~~~~~~~~~~~~
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~"""

lines = original_l3.strip().split('\n')
H = len(lines)
W = len(lines[0])

mask = [[c != '~' for c in row] for row in lines]

def evaluate(grid):
    start_node = (35, 19)
    goal_node = (3, 19)
    walkable = set()
    for r in range(H):
        for c in range(W):
            if grid[r][c] in ' SG':
                walkable.add((r, c))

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
    
    return dist, dead_ends

best_grid = None
best_dist = -1

for attempt in range(100):
    grid = [['#' for _ in range(W)] for _ in range(H)]
    for r in range(H):
        for c in range(W):
            if not mask[r][c]:
                grid[r][c] = '~'

    cells = []
    for r in range(1, H, 2):
        for c in range(1, W, 2):
            if mask[r][c]:
                cells.append((r, c))

    visited = set()
    stack = []
    start_cell = (35, 19)
    stack.append(start_cell)
    visited.add(start_cell)
    grid[start_cell[0]][start_cell[1]] = ' '

    while stack:
        curr = stack[-1]
        r, c = curr
        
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

    walls_to_remove = []
    for r in range(1, H-1):
        for c in range(1, W-1):
            if mask[r][c] and grid[r][c] == '#':
                if grid[r-1][c] == ' ' and grid[r+1][c] == ' ' and grid[r][c-1] == '#' and grid[r][c+1] == '#':
                    walls_to_remove.append((r, c))
                elif grid[r][c-1] == ' ' and grid[r][c+1] == ' ' and grid[r-1][c] == '#' and grid[r+1][c] == '#':
                    walls_to_remove.append((r, c))

    random.shuffle(walls_to_remove)
    num_loops = len(walls_to_remove) // 6
    for i in range(num_loops):
        r, c = walls_to_remove[i]
        grid[r][c] = ' '

    grid[35][19] = 'S'
    grid[3][19] = 'G'

    dist, dead_ends = evaluate(grid)
    if dist > best_dist:
        best_dist = dist
        best_grid = grid

print(f"Best shortest path: {best_dist}")
dist, dead_ends = evaluate(best_grid)
print(f"Dead ends: {dead_ends}")

result = '\n'.join(''.join(row) for row in best_grid)
with open('l3_new_map.txt', 'w') as f:
    f.write(result)
