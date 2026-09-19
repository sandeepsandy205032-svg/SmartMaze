import re
import ast

def parse_levels():
    with open('cpp/src/LevelManager.cpp', 'r') as f:
        content = f.read()

    # Find the levels array
    match = re.search(r'levels\s*=\s*\{(.*?)\n    \};', content, re.DOTALL)
    if not match:
        print("Could not find levels array")
        return
    levels_str = match.group(1)
    
    # We will use regex to extract each level block
    # A level block starts with { and ends with }, followed by , or nothing.
    level_blocks = re.findall(r'\{\s*(\d+),\s*"([^"]+)",\s*(\d+),\s*"([^"]+)",\s*PuzzleType::([a-zA-Z]+),\s*(.*?)\n\s*\}', levels_str, re.DOTALL)
    
    for block in level_blocks:
        l_id, l_name, l_diff, l_map, l_type, l_rest = block
        lines = l_map.split('\n')
        h = len(lines)
        w = len(lines[0]) if h > 0 else 0
        
        s_pos = None
        g_pos = None
        for y, row in enumerate(lines):
            for x, char in enumerate(row):
                if char == 'S': s_pos = f"({x}, {y})"
                if char == 'G': g_pos = f"({x}, {y})"
                
        print(f"LEVEL {int(l_id):02} — {l_name.split('— ')[-1]}")
        print(f"------------------------")
        print(f"Grid:\nExpected: Varies\nActual: {w}x{h}")
        print(f"\nStart:\nExpected: Valid walkable cell\nActual: {s_pos}")
        print(f"\nGoal:\nExpected: Valid walkable cell\nActual: {g_pos}")
        print(f"\nPrimary Mechanic:\nExpected: Matches intended progression\nActual: {l_type}")
        print(f"\nPuzzle Objects:\nExpected: Valid coordinates and IDs\nActual: {l_rest.strip()}")
        print("\n" + "="*50 + "\n")

parse_levels()
