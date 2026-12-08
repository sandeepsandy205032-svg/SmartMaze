from generate_l7_spiral import build_perfect_l7_spiral

maze_lines = build_perfect_l7_spiral()

full_cpp_str = ",\n".join([f'"{line}\\n"' for line in maze_lines])
with open("scratch/cpp_l7_maze_data.txt", "w") as f:
    f.write(full_cpp_str)

print("Saved scratch/cpp_l7_maze_data.txt successfully!")
