import sys
import re

with open('cpp/src/LevelManager.cpp', 'r', encoding='utf-8') as f:
    content = f.read()

# Replace ending zeros for Level 1, 2, 3
# Level 1: {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, 0
content = content.replace('{}, {}, {}, {}, {}, {}, {}, {}, {}, {}, 0', '{}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, 0')

# Level 2: {}, {}, {}, {}, {}, {}, {}, {}, 0, 3 // defaultChallengeId = 3 (Blind Maze)
content = content.replace('{}, {}, {}, {}, {}, {}, {}, {}, 0, 3 // defaultChallengeId = 3 (Blind Maze)', '{}, {}, {}, {}, {}, {}, {}, {}, {}, 0, 3 // defaultChallengeId = 3 (Blind Maze)')

# Level 3: { {1, {19, 3}, {19, 10}, false} },\n            0, // moveLimit
content = re.sub(r'\{ \{1, \{19, 3\}, \{19, 10\}, false\} \},\s*0, // moveLimit', '{ {1, {19, 3}, {19, 10}, false} },\n            {}, // commitmentZones\n            0, // moveLimit', content)

# Level 5: {}, {}, {}, {}, {}, {}, {}, 0
content = content.replace('{}, {}, {}, {}, {}, {}, {}, 0', '{}, {}, {}, {}, {}, {}, {}, {}, 0')

# Level 6: {}, {}, {}, {}, {}, 0
content = content.replace('{}, {}, {}, {}, {}, 0', '{}, {}, {}, {}, {}, {}, 0')

# Level 7: {}, {}, {}, {}, 0
content = content.replace('{}, {}, {}, {}, 0', '{}, {}, {}, {}, {}, 0')

# Level 8: {}, {}, {}, 0
content = content.replace('{}, {}, {}, 0', '{}, {}, {}, {}, 0')

# Level 9: {}, {}, 0
content = content.replace('{}, {}, 0', '{}, {}, {}, 0')

# Level 10: {}, 0
content = content.replace('{}, 0', '{}, {}, 0')

with open('cpp/src/LevelManager.cpp', 'w', encoding='utf-8') as f:
    f.write(content)

print("Patch applied for commitmentZones on all levels")
