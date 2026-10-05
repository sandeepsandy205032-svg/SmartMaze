import re

# Read the generated mazes
with open('10_mazes_output.txt', 'r', encoding='utf-8') as f:
    txt = f.read()

# Parse mazes from txt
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
    cpp_str = "            " + "\n            ".join(f'"{line}\\n"' for line in lines[:-1]) + f'\n            "{lines[-1]}"'
    cpp_mazes.append(cpp_str)

# Update LevelManager.cpp
with open('cpp/src/LevelManager.cpp', 'r', encoding='utf-8') as f:
    content = f.read()

for i in range(1, 11):
    # Regex to find the level definition and its maze string
    pattern = r'({\s*' + str(i) + r',\s*"[^"]*",\s*\d+,\s*)(?:"[^"]*(?:\\n[^"]*)*")'
    
    def repl(m):
        return m.group(1) + cpp_mazes[i-1]
        
    new_content, count = re.subn(pattern, repl, content, count=1)
    if count == 0:
        print(f"Failed to replace level {i}")
    else:
        print(f"Replaced level {i}")
        content = new_content

with open('cpp/src/LevelManager.cpp', 'w', encoding='utf-8') as f:
    f.write(content)

print("Done updating LevelManager.cpp")
