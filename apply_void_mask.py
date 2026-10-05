import re
import math

W, H = 39, 39

def dist(x1, y1, x2, y2):
    return math.hypot(x1 - x2, y1 - y2)

def generate_shape_mask(shape_name):
    mask = [[False for _ in range(W)] for _ in range(H)]
    cx, cy = W // 2, H // 2
    for y in range(1, H-1):
        for x in range(1, W-1):
            if shape_name == "SQUARE":
                if 1 <= x <= W-2 and 1 <= y <= H-2:
                    mask[y][x] = True
            elif shape_name == "OCTAGON":
                if x + y >= 12 and (W - 1 - x) + y >= 12 and x + (H - 1 - y) >= 12 and (W - 1 - x) + (H - 1 - y) >= 12:
                    mask[y][x] = True
            elif shape_name == "DIAMOND":
                if abs(x - cx) + abs(y - cy) <= 17:
                    mask[y][x] = True
            elif shape_name == "CIRCLE":
                if dist(x, y, cx, cy) <= 18:
                    mask[y][x] = True
            elif shape_name == "HEART":
                nx = (x - cx) / 10.0
                ny = -(y - cy) / 10.0
                ny += 0.5
                if (nx**2 + ny**2 - 1)**3 - (nx**2 * ny**3) <= 0:
                    mask[y][x] = True
            elif shape_name == "CROSS":
                if (13 <= x <= 25) or (13 <= y <= 25):
                    mask[y][x] = True
            elif shape_name == "SPIRAL":
                d = dist(x, y, cx, cy)
                if d <= 18:
                    theta = math.atan2(y - cy, x - cx)
                    norm_theta = (theta / (2 * math.pi)) % 1.0
                    phase = (d / 7.0 - norm_theta) % 1.0
                    if d < 3 or phase < 0.55:
                        mask[y][x] = True
            elif shape_name == "NESTED_DIAMOND":
                d = abs(x - cx) + abs(y - cy)
                if d <= 17 and (d <= 4 or (6 <= d <= 10) or (12 <= d <= 17)):
                    mask[y][x] = True
            elif shape_name == "HEXAGON":
                dy = abs(y - cy)
                dx = abs(x - cx)
                if dx + dy / math.sqrt(3) <= 18 and dy <= 16:
                    mask[y][x] = True
            elif shape_name == "CONCENTRIC":
                d = dist(x, y, cx, cy)
                if d <= 17 and (d <= 4 or (6 <= d <= 10) or (12 <= d <= 17)):
                    mask[y][x] = True
    return mask

shapes = [
    "SQUARE",
    "OCTAGON",
    "DIAMOND",
    "CIRCLE",
    "HEART",
    "CROSS",
    "SPIRAL",
    "NESTED_DIAMOND",
    "HEXAGON",
    "CONCENTRIC"
]

with open('cpp/src/LevelManager.cpp', 'r', encoding='utf-8') as f:
    content = f.read()

for i, shape in enumerate(shapes):
    level_id = i + 1
    mask = generate_shape_mask(shape)
    
    # We find the string literal for the maze
    pattern = r'({\s*' + str(level_id) + r',\s*"[^"]*",\s*\d+,\s*)(?:(?:"[^"]*"\s*)+),?(?=\s*PuzzleType::)'
    
    match = re.search(pattern, content)
    if not match:
        print(f"Failed to find level {level_id}")
        continue
        
    full_match = match.group(0)
    prefix = match.group(1)
    
    # Extract the string content
    # Since we know the previous injection created a single string literal bounded by " ... " (and maybe some whitespace/comma),
    # Let's extract exactly the maze content.
    # Actually, we can just find all characters inside the quote!
    
    str_match = re.search(r'"([^"]*)"', full_match[len(prefix):])
    if not str_match:
        print("Could not find string literal inside level", level_id)
        continue
        
    maze_str = str_match.group(1)
    # The maze is WxH, separated by \n
    rows = maze_str.split('\\n')
    
    new_rows = []
    for y in range(len(rows)):
        row = list(rows[y])
        for x in range(len(row)):
            # If not in shape, replace with ~
            if y < H and x < W and not mask[y][x]:
                if row[x] == '#':
                    row[x] = '~'
        new_rows.append("".join(row))
        
    new_maze_str = "\\n".join(new_rows)
    new_full = prefix + '"' + new_maze_str + '",'
    
    content = content[:match.start()] + new_full + content[match.end():]
    print(f"Updated Level {level_id}")

with open('cpp/src/LevelManager.cpp', 'w', encoding='utf-8') as f:
    f.write(content)
print("Saved LevelManager.cpp")
