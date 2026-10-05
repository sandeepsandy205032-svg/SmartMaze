import re

with open('10_mazes_output.txt', 'r', encoding='utf-8') as f:
    txt = f.read()

mazes = []
current_maze = []
in_map = False
for line in txt.splitlines():
    if line.startswith("Map:"):
        in_map = True
        current_maze = []
    elif in_map:
        if line.startswith("#"):
            current_maze.append(line)
        elif current_maze and line.strip() == "":
            mazes.append("\n".join(current_maze))
            in_map = False

if len(mazes) != 10:
    print(f"Error: Found {len(mazes)} mazes instead of 10.")
    exit(1)

# Format for C++
cpp_mazes = []
for m in mazes:
    lines = m.split("\n")
    # Make it a SINGLE string literal to avoid concatenation issues in future
    cpp_str = '"' + "\\n".join(lines) + '"'
    cpp_mazes.append(cpp_str)

with open('cpp/src/LevelManager.cpp', 'r', encoding='utf-8') as f:
    lines = f.readlines()

new_lines = []
i = 0
level_index = 0

while i < len(lines):
    line = lines[i]
    new_lines.append(line)
    
    # Detect the start of a LevelDefinition
    # We look for something like `            1,\n` followed by title, then difficulty, then maze data
    if re.match(r'^\s*\{\s*$', line) and i + 3 < len(lines):
        m_id = re.match(r'^\s*(\d+),\s*$', lines[i+1])
        if m_id:
            level_id = int(m_id.group(1))
            if 1 <= level_id <= 10:
                # We are at `{`
                new_lines.append(lines[i+1]) # id
                new_lines.append(lines[i+2]) # title
                new_lines.append(lines[i+3]) # difficulty
                
                # Now inject the new maze
                new_lines.append("            " + cpp_mazes[level_id - 1] + ",\n")
                
                # Skip the old maze lines
                skip_i = i + 4
                while skip_i < len(lines):
                    # Keep skipping until we find PuzzleType or a line that looks like the next field
                    if "PuzzleType::" in lines[skip_i]:
                        break
                    skip_i += 1
                
                i = skip_i - 1 # Next iteration will process PuzzleType line
                continue
    i += 1

with open('cpp/src/LevelManager.cpp', 'w', encoding='utf-8') as f:
    f.writelines(new_lines)

print("LevelManager.cpp successfully rebuilt with single-string literals.")
