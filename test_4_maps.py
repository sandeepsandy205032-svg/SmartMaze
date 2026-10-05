import collections

map_l03 = """\
###############
#S  #       #G#
# # # ##### # #
# #   #   #   #
# ####### ### #
#       # #   #
# ##### # # ###
#     #   #   #
##### ####### #
#   #       # #
# # ####### # #
# #         # #
# ########### #
#             #
###############"""

map_l05 = """\
#################
#S  #     #     #
### # ### # ### #
#   #   # #   # #
# ##### # ### # #
# #     #     # #
# # ######### # #
# # #       # # #
# # # ##### # # #
# # # #   # # # #
# # # ### # # # #
# # #     # # # #
# # ####### # # #
# #         #   #
# ########### ###
#             #G#
#################"""

map_l07 = """\
#################
#S  #       #  G#
### # ##### # ###
#   #       #   #
# ##### # ##### #
#     # # #     #
##### # # # #####
#   # # # # #   #
# # # # # # # # #
# #   # # #   # #
# # # # # # # # #
#   #       #   #
### ######### ###
#   #       #   #
# ######### # # #
#       T     # #
#################"""

map_l08 = """\
#################
#S  #           #
### # ######### #
#   #         # #
# ########### # #
#           # # #
########### # # #
#           # # #
# ########### # #
# #           # #
# # ######### # #
# # #       # # #
# # # ##### # # #
# # # #   # # # #
# #   # # # # # #
# ##### ### # ###
#             #G#
#################"""

def test_map(name, map_str, s, g):
    lines = map_str.split('\n')
    w, h = len(lines[0]), len(lines)
    print(f"\\n--- {name} ---")
    print(f"Dim: {w}x{h}")
    # find S and G
    fs, fg = None, None
    for y,r in enumerate(lines):
        for x,c in enumerate(r):
            if c=='S': fs=(x,y)
            if c=='G': fg=(x,y)
    print(f"Found S: {fs}, G: {fg} (Expected S:{s}, G:{g})")
    
    q = collections.deque([(fs, 0)])
    vis = set([fs])
    while q:
        curr, dist = q.popleft()
        if curr == fg:
            print("Base BFS: REACHABLE", dist)
            return
        cx,cy = curr
        for dx,dy in [(0,1),(0,-1),(1,0),(-1,0)]:
            nx,ny = cx+dx, cy+dy
            if 0<=nx<w and 0<=ny<h and lines[ny][nx] in (' ','S','G') and (nx,ny) not in vis:
                vis.add((nx,ny))
                q.append(((nx,ny), dist+1))
    print("Base BFS: UNREACHABLE")

test_map("L03", map_l03, (1,1), (13,1))
test_map("L05", map_l05, (1,1), (15,15))
test_map("L07", map_l07, (1,1), (15,1))
test_map("L08", map_l08, (1,1), (15,16))
