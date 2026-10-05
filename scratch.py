with open('cpp/src/LevelManager.cpp', 'r', encoding='utf-8') as f:
    lines = f.readlines()

new_lines = []
for i in range(len(lines)):
    line = lines[i]
    if '"' in line and 'PuzzleType::' in lines[i+1] if i+1 < len(lines) else False:
        # This is the dummy string right before PuzzleType.
        # But wait, we just injected the new maze string which also is before PuzzleType!
        # Ah, the new maze string was injected and is also a string!
        pass
