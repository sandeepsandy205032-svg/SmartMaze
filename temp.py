import re

with open('cpp/src/LevelManager.cpp', 'r', encoding='utf-8') as f:
    content = f.read()

# Level 1
content = content.replace('{}, {}, {}, {}, {}, {}, {}, {}, {}, {}, 0', '{}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, 0')

# Level 2 (Blind Maze - wait, Level 2 in git might be Verdant Passages?)
# Let's see what Level 2 looks like in git:
# }, {}, {}, {}, {}, {}, 0
content = content.replace('}, {}, {}, {}, {}, {}, {}, 0', '}, {}, {}, {}, {}, {}, {}, {}, 0')
content = content.replace('}, {}, {}, {}, {}, {}, 0', '}, {}, {}, {}, {}, {}, {}, 0')

# Actually, let's just use regex to find the `0` or `0, 3` at the end of the arrays.
# It is much safer to match: `PuzzleType::([A-Za-z]+),` and then just find the `0` before the `}`.

with open('cpp/src/LevelManager.cpp', 'w', encoding='utf-8') as f:
    f.write(content)
