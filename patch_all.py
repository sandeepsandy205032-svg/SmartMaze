import sys
import re

with open('cpp/src/LevelManager.cpp', 'r', encoding='utf-8') as f:
    content = f.read()

# I will just write a python script that replaces the '0' or '65' or '100' (moveLimit) 
# which is at the end of the vector lists, right before the optional challenge/objective.
# Actually, since I have full python, I can just use regex.
# The moveLimit is an integer, typically 0, sometimes 65, etc.
# We want to find: `}, (\d+)\n` or `}, (\d+), (\d+) //`
# and replace it with `}, {}, \1\n`

# It is safer to just replace all `0\n        },` with `{}, 0\n        },`
# Let's just do it manually for the 20 levels.

# 1
content = content.replace('{}, {}, {}, {}, {}, {}, {}, {}, {}, {}, 0', '{}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, 0')
# 2
content = content.replace('{}, {}, {}, {}, {}, {}, {}, {}, 0\n        },', '{}, {}, {}, {}, {}, {}, {}, {}, {}, 0\n        },')
# 3
content = content.replace('{}, {}, {}, {}, {}, {}, 0\n        },', '{}, {}, {}, {}, {}, {}, {}, 0\n        },')
# 4
content = content.replace('{}, {}, {}, {}, {}, 0\n', '{}, {}, {}, {}, {}, {}, 0\n')
# 5
content = content.replace('{}, {}, {}, {}, {}, {}, {}, 0\n', '{}, {}, {}, {}, {}, {}, {}, {}, 0\n')
# 6
content = content.replace('{}, {}, {}, {}, {}, {}, {}, {}, {}, {}, 65', '{}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, 65')
# 7
content = content.replace('{}, {}, {}, 0\n        },', '{}, {}, {}, {}, 0\n        },')
# 8
content = content.replace('}, {}, 0\n        },', '}, {}, {}, 0\n        },')
# 9
content = content.replace('{}, {}, {}, {}, 0\n', '{}, {}, {}, {}, {}, 0\n')
# 10
content = content.replace('{}, {}, {}, {}, {}, {}, {}, {}, 0\n        },', '{}, {}, {}, {}, {}, {}, {}, {}, {}, 0\n        },')
# 11
content = content.replace('{ {{2, 1}, OneWayDirection::RIGHT} },\n            {}, {}, {}, {}, {}, {}, 0', '{ {{2, 1}, OneWayDirection::RIGHT} },\n            {}, {}, {}, {}, {}, {}, {}, 0')
# 12
content = content.replace('{ {1, {1, 13}, 1, true, false} },\n            {},\n            {}, {}, {}, {}, {}, 0', '{ {1, {1, 13}, 1, true, false} },\n            {},\n            {}, {}, {}, {}, {}, {}, 0')
# 13
content = content.replace('{{10, 11}}, 0} },\n            {}, {}, {}, 0', '{{10, 11}}, 0} },\n            {}, {}, {}, {}, 0')
# 14
content = content.replace('{ {{2, 1}, OneWayDirection::RIGHT} },\n            {}, {}, {}, {}, {}, 0', '{ {{2, 1}, OneWayDirection::RIGHT} },\n            {}, {}, {}, {}, {}, {}, 0')
# 15
content = content.replace('{{9, 10}}, 0} },\n            {}, {}, {}, 0', '{{9, 10}}, 0} },\n            {}, {}, {}, {}, 0')
# 16
content = content.replace('{1, 13}, 25, false} },\n            {}, 0', '{1, 13}, 25, false} },\n            {}, {}, 0')
# 17
content = content.replace('{10, 10}, 1, false} },\n            {},\n            {}, {}, {}, {}, 0', '{10, 10}, 1, false} },\n            {},\n            {}, {}, {}, {}, {}, 0')
# 18
content = content.replace('{ {{2, 1}, OneWayDirection::RIGHT} },\n            {}, {}, {}, {}, {}, {}, 0', '{ {{2, 1}, OneWayDirection::RIGHT} },\n            {}, {}, {}, {}, {}, {}, {}, 0')
# 19
content = content.replace('{ {{2, 1}, OneWayDirection::RIGHT} },\n            {}, {}, {}, {}, {}, {}, {}, 0', '{ {{2, 1}, OneWayDirection::RIGHT} },\n            {}, {}, {}, {}, {}, {}, {}, {}, 0')
# 20
content = content.replace('{ {{2, 1}, OneWayDirection::RIGHT} },\n            {}, {}, {}, {}, {}, {}, 0', '{ {{2, 1}, OneWayDirection::RIGHT} },\n            {}, {}, {}, {}, {}, {}, {}, 0')


with open('cpp/src/LevelManager.cpp', 'w', encoding='utf-8') as f:
    f.write(content)

print("Patch applied for all 20 levels")
