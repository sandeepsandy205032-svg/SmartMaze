with open('cpp/src/LevelManager.cpp', 'r', encoding='utf-8') as f:
    lines = f.readlines()

new_lines = []
i = 0
while i < len(lines):
    if "PuzzleType::" in lines[i]:
        # Check if the previous line in new_lines is just a tiny dummy string
        # A full maze string has \n in it, a dummy string is just "#################",
        if len(new_lines) > 0 and new_lines[-1].strip().startswith('"') and "\\n" not in new_lines[-1]:
            # This is the dummy string! Remove it!
            new_lines.pop()
    new_lines.append(lines[i])
    i += 1

with open('cpp/src/LevelManager.cpp', 'w', encoding='utf-8') as f:
    f.writelines(new_lines)

print("Fixed LevelManager dummy strings.")
