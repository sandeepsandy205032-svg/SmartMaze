import collections

map_str = """\
###############
#S  #        G#
### # ####### #
#   # #     # #
# ### # ### # #
# #   # #   # #
# # ### # ### #
# # #   # #   #
# # # ### # ###
# # # #   #   #
# # # # ### ###
#   # #     # #
##### ####### #
#             #
###############"""

lines = map_str.split('\n')
w, h = len(lines[0]), len(lines)
start, goal = (1,1), (13,1)
oneWays = [{'x': 1, 'y': 11, 'dir': 'DOWN'}, {'x': 13, 'y': 11, 'dir': 'UP'}]

def bfs():
    q = collections.deque([(start, [start])])
    visited = set([start])
    while q:
        curr, path = q.popleft()
        cx, cy = curr
        if curr == goal: return path
        for dx, dy, dr in [(0,1,'DOWN'),(0,-1,'UP'),(1,0,'RIGHT'),(-1,0,'LEFT')]:
            nx, ny = cx+dx, cy+dy
            if 0<=nx<w and 0<=ny<h and lines[ny][nx] in (' ', 'S', 'G'):
                is_ow_from = next((o for o in oneWays if o['x']==cx and o['y']==cy), None)
                is_ow_to = next((o for o in oneWays if o['x']==nx and o['y']==ny), None)
                if is_ow_from and is_ow_from['dir'] != dr: continue
                if is_ow_to and dr != is_ow_to['dir']: continue
                if (nx, ny) not in visited:
                    visited.add((nx, ny))
                    q.append(((nx, ny), path + [(nx, ny)]))
    return None

p = bfs()
print('Path:', p)
if not p:
    # try standard bfs
    q = collections.deque([(start, [start])])
    visited = set([start])
    while q:
        curr, path = q.popleft()
        cx, cy = curr
        if curr == goal:
            print('Base path:', path)
            break
        for dx, dy in [(0,1),(0,-1),(1,0),(-1,0)]:
            nx, ny = cx+dx, cy+dy
            if 0<=nx<w and 0<=ny<h and lines[ny][nx] in (' ', 'S', 'G'):
                if (nx, ny) not in visited:
                    visited.add((nx, ny))
                    q.append(((nx, ny), path + [(nx, ny)]))
