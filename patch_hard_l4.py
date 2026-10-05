import re

with open('level4_generated.txt', 'r') as f:
    l4_data = f.read().split('\n\n')
    maze_str = l4_data[0].strip()
    commit_str = l4_data[1].strip()

new_level = f'''        {{
            4,
            "04 — THE COMMITMENT RING",
            2,
{maze_str},
            PuzzleType::Commitment,
            {{}}, {{}}, {{}}, {{}}, {{}}, {{}}, {{}}, {{}}, {{}}, {{}},
            {{ // commitmentZones
                {commit_str}
            }},
            0, 0, // moveLimit, defaultChallengeId
            ObjectiveDefinition{{
                "THE COMMITMENT RING", "Think before you act.", 
                {{ ObjectiveStep{{1, "Navigate the Ring", false, false}} }}
            }},
            {{}} // messages
        }},'''

with open('cpp/src/LevelManager.cpp', 'r', encoding='utf-8') as f:
    content = f.read()

pattern = r'        \{\n            4,\n            "04 — THE COMMITMENT RING",.*?// messages\n        \},'
# Use a lambda to avoid backslash escaping issues in re.sub
new_content = re.sub(pattern, lambda m: new_level, content, flags=re.DOTALL)

with open('cpp/src/LevelManager.cpp', 'w', encoding='utf-8') as f:
    f.write(new_content)
    
print("Fixed C++ string literals!")
