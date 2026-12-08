from generate_l7_spiral import build_perfect_l7_spiral

maze = build_perfect_l7_spiral()

for y in range(39):
    print(f"y={y:02d}, x=19: '{maze[y][19]}'")
