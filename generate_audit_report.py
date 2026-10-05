import re

txt = open('10_mazes_output.txt', 'r', encoding='utf-8').read()

levels_data = []

current_level = {}
in_map = False
map_lines = []

for line in txt.splitlines():
    if line.startswith("==="):
        if current_level:
            current_level['map'] = "\n".join(map_lines)
            levels_data.append(current_level)
        current_level = {}
        in_map = False
        map_lines = []
    elif line.startswith("Level"):
        # Level 1 - SQUARE
        parts = line.split(" - ")
        num = parts[0].split()[1]
        shape = parts[1]
        current_level['num'] = num
        current_level['shape'] = shape
        
        challenges = {
            "1": "Normal Maze",
            "2": "Blind Maze",
            "3": "Mirror Maze",
            "4": "One Direction Maze",
            "5": "Minimal Moves",
            "6": "Hunters + Normal",
            "7": "Hunters + Blind",
            "8": "Hunters + Mirror",
            "9": "Hunters + Dual World",
            "10": "Hunters + Advanced Combined"
        }
        current_level['challenge'] = challenges[num]
        
    elif ":" in line and not in_map:
        key, val = line.split(":", 1)
        key = key.strip()
        val = val.strip()
        if key == "Map":
            in_map = True
        else:
            current_level[key] = val
    elif in_map and line.startswith("#"):
        # Convert spaces to dots for Walkable
        new_line = ""
        for c in line:
            if c == ' ':
                new_line += '.'
            else:
                new_line += c
        map_lines.append(new_line)

if current_level:
    current_level['map'] = "\n".join(map_lines)
    levels_data.append(current_level)

with open('final_audit_report.md', 'w', encoding='utf-8') as f:
    f.write("### FINAL TOPOLOGY AUDIT REPORT\n\n")
    
    # Table Header
    f.write("| LEVEL | SHAPE | CHALLENGE | WALKABLE CELLS | START | GOAL | TREASURE | SHORTEST PATH | MEANINGFUL JUNCTIONS | SHORT DEAD ENDS | MEDIUM DEAD ENDS | LONG DEAD ENDS | MEANINGFUL LOOPS | CONNECTED COMPONENTS |\n")
    f.write("|---|---|---|---|---|---|---|---|---|---|---|---|---|---|\n")
    
    for l in levels_data:
        t = l.get("Treasure location", "N/A")
        f.write(f"| {l['num']} | {l['shape']} | {l['challenge']} | {l.get('Walkable cells', '-')} | {l.get('Start coordinate', '-')} | {l.get('Goal coordinate', '-')} | {t} | {l.get('Shortest Start->Goal path', '-')} | {l.get('Meaningful Junctions', '-')} | {l.get('Short Dead Ends', '-')} | {l.get('Medium Dead Ends', '-')} | {l.get('Long Dead Ends', '-')} | {l.get('Meaningful Loops', '-')} | {l.get('Connected components', '-')} |\n")
        
    f.write("\n\n### DEBUG MAPS\n\n")
    
    for l in levels_data:
        f.write(f"#### Level {l['num']} — {l['shape']} ({l['challenge']})\n")
        f.write("```\n")
        f.write(l['map'] + "\n")
        f.write("```\n\n")
