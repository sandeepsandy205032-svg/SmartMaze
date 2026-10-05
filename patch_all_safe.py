import re

with open('cpp/src/LevelManager.cpp', 'r', encoding='utf-8') as f:
    lines = f.readlines()

new_lines = []
for i, line in enumerate(lines):
    # Match the line that ends the array list and starts with integers:
    # e.g. "            {}, {}, {}, 0\n"
    # Or "            { {1, {17, 15}, {1, 13}, 25, false} },\n            {}, {}, 115\n        },"
    
    # Let's find any line that has an integer as the last element before the newline, 
    # BUT wait, the lines end with ` 0\n` or `, 0\n` or ` 65\n`
    # Actually, let's just find lines that match: `(.*?)(?:,\s*)?(\b\d+\b)\s*$` (excluding comments)
    
    # A safer approach: I will manually patch each known line index because there are only 20 levels.
    # Level 1: line 43
    if i == 43 and '0' in line:
        line = line.replace('{}, 0', '{}, {}, 0')
    # Level 2: line 69
    elif i == 68 and '0' in line:
        line = line.replace('{}, 0', '{}, {}, 0')
    # Level 3: line 94
    elif i == 93 and '0' in line:
        line = line.replace('{}, 0', '{}, {}, 0')
    
    new_lines.append(line)

# Let's just use a simpler regex that matches `, 0` or `, 65` or `, 115` at the end of a statement just before `\n` or `\n        },`
# Since I only added `commitmentZones` as the 11th argument, ANY Level initialization that provides `moveLimit` as the 11th argument now needs to provide it as the 12th argument.
