import re

with open("cpp/src/LevelManager.cpp", "r") as f:
    content = f.read()

def replace_match(m):
    prefix = m.group(1)
    return prefix + """,
            {
                "LABYRINTH OBJECTIVE",
                "Navigate the ancient architecture and reach the exit.",
                {
                    {1, "Understand the environment mechanics.", false},
                    {2, "Reach the final gateway.", false}
                }
            },
            {
                {1, MessageCategory::OBJECTIVE, "NEW REALM", "You have entered a new section of the labyrinth. Adapt and overcome.", "[PROCEED]", -1, -1, "ENTER"}
            }
        },"""

# We look for a line ending with a 0, then a newline and a closing brace with comma.
# e.g.:
#             {}, {}, {}, {}, {}, 0
#         },

# Some have move limits like 65, 115, 150
content = re.sub(r'(\s*\{[^\}]*\}[,\s]*0)\n\s*\},', replace_match, content)
content = re.sub(r'([,\s]*65)\n\s*\},', replace_match, content)
content = re.sub(r'([,\s]*115)\n\s*\},', replace_match, content)
content = re.sub(r'([,\s]*150)\n\s*\},', replace_match, content)

with open("cpp/src/LevelManager.cpp", "w") as f:
    f.write(content)
print("Updated LevelManager.cpp")
