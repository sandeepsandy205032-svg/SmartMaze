import re

def validate_maze(level_num, maze_str, expected_w, expected_h, puzzle_objects):
    lines = [line for line in maze_str.strip().split('\n') if line]
    h = len(lines)
    w = len(lines[0]) if h > 0 else 0
    
    print(f"=== Validating Level {level_num} ===")
    
    # Check dimensions
    if w != expected_w or h != expected_h:
        print(f"FAIL: Dimensions {w}x{h}, expected {expected_w}x{expected_h}")
        return False
        
    s_count = 0
    g_count = 0
    s_pos = None
    g_pos = None
    
    # Check chars and S/G
    for y, row in enumerate(lines):
        if len(row) != w:
            print(f"FAIL: Row {y} has length {len(row)}, expected {w}")
            return False
        for x, char in enumerate(row):
            if char not in ['#', ' ', 'S', 'G']:
                print(f"FAIL: Invalid char '{char}' at ({x}, {y})")
                return False
            if char == 'S':
                s_count += 1
                s_pos = (x, y)
            if char == 'G':
                g_count += 1
                g_pos = (x, y)
                
    if s_count != 1:
        print(f"FAIL: Found {s_count} Starts, expected 1")
        return False
    if g_count != 1:
        print(f"FAIL: Found {g_count} Goals, expected 1")
        return False
        
    print(f"Dimensions OK ({w}x{h})")
    print(f"Start OK: {s_pos}")
    print(f"Goal OK: {g_pos}")
    
    # Check objects
    for obj_name, coords in puzzle_objects.items():
        if isinstance(coords, list):
            for i, coord in enumerate(coords):
                if isinstance(coord, tuple) and len(coord) == 2:
                    cx, cy = coord
                    if cx < 0 or cx >= w or cy < 0 or cy >= h:
                        print(f"FAIL: {obj_name}[{i}] at ({cx}, {cy}) is out of bounds")
                        return False
                    if lines[cy][cx] == '#':
                        print(f"WARNING: {obj_name}[{i}] at ({cx}, {cy}) is on a wall. Is this intended?")
        elif isinstance(coords, tuple) and len(coords) == 2:
            cx, cy = coords
            if cx < 0 or cx >= w or cy < 0 or cy >= h:
                print(f"FAIL: {obj_name} at ({cx}, {cy}) is out of bounds")
                return False
            if lines[cy][cx] == '#':
                print(f"WARNING: {obj_name} at ({cx}, {cy}) is on a wall. Is this intended?")
                
    print("Objects bounded OK.")
    print("========================\n")
    return True

# Example Usage:
# validate_maze(3, "...", 15, 15, {"oneway1": (2, 1), "oneway2": (7, 7)})
