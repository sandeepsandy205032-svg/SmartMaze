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

if in_map and current_maze:
    mazes.append("\n".join(current_maze))

cpp_mazes = []
for m in mazes:
    lines = m.split("\n")
    cpp_str = '"' + "\\n".join(lines) + '"'
    cpp_mazes.append(cpp_str)

with open('cpp/src/LevelManager.cpp', 'r', encoding='utf-8') as f:
    content = f.read()

for i in range(10):
    level_id = i + 1
    # Match the prefix and the string literal(s) including optional trailing comma
    pattern = r'({\s*' + str(level_id) + r',\s*"[^"]*",\s*\d+,\s*)(?:(?:"[^"]*"\s*)+),?(?=\s*PuzzleType::)'
    
    def repl(m, text=cpp_mazes[i]):
        return m.group(1) + text + ","
        
    new_content, count = re.subn(pattern, repl, content, count=1)
    if count == 0:
        print(f"Failed to replace level {level_id}")
    else:
        content = new_content

with open('cpp/src/LevelManager.cpp', 'w', encoding='utf-8') as f:
    f.write(content)

print("Injected cleanly with function replacer.")
