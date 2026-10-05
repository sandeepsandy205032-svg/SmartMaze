import re

with open('cpp/src/LevelManager.cpp', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i, line in enumerate(lines):
    if 'PuzzleType::' in line:
        for j in range(1, 10):
            if i+j < len(lines):
                # match the ending number (moveLimit) which is preceded by a comma and optional spaces
                match = re.search(r'(,\s*)(\d+)(\s*(?://.*)?)$', lines[i+j])
                if match:
                    # replace the comma + number with comma + {} + number
                    lines[i+j] = lines[i+j][:match.start(1)] + match.group(1) + '{}, ' + match.group(2) + match.group(3)
                    break

with open('cpp/src/LevelManager.cpp', 'w', encoding='utf-8') as f:
    f.writelines(lines)

print("Safely patched all moveLimits")
