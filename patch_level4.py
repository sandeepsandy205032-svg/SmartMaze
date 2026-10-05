import sys

new_level = '''        {
            4,
            "04 — THE COMMITMENT RING",
            2,
"~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~\\n"
"~~~~~~~~~~~~~~~~~~~G~~~~~~~~~~~~~~~~~~~\\n"
"~~~~~~~~~~~~~~##### #####~~~~~~~~~~~~~~\\n"
"~~~~~~~~~~~   #             ~~~~~~~~~~~\\n"
"~~~~~~~~~~# #   # # #  #### #~~~~~~~~~~\\n"
"~~~~~~~~#     # #   #     #   #~~~~~~~~\\n"
"~~~~~~~## ##### # ### ### # ####~~~~~~~\\n"
"~~~~~~#   #     #         #     #~~~~~~\\n"
"~~~~~## # # # # # # ### #### ## ##~~~~~\\n"
"~~~~~   # # # #     #   #     #   ~~~~~\\n"
"~~~~# # #   # #### ## #   # # ### #~~~~\\n"
"~~~   #     #           # #       # ~~~\\n"
"~~~ # # ### ## ## #  ##   ####### # ~~~\\n"
"~~~   # #       #                   ~~~\\n"
"~~# # ### # # ### # # ### # ##  # # #~~\\n"
"~~#       #       #       # #   #   #~~\\n"
"~~# # #   # # # #### ## # #   # ### #~~\\n"
"~~#   #   #               # # #   # #~~\\n"
"~~# # # # ###### #### # ### # ### # #~~\\n"
"~   #   #         #   # #       #     ~\\n"
"~~# # # ## ###  #   # # ### ##  ### #~~\\n"
"~~# #           # #   #             #~~\\n"
"~~# ### #### ## # # # ####  #####   #~~\\n"
"~~#   #       #   #   #     #   # # #~~\\n"
"~~### # ### # # # # ### ### # ### # #~~\\n"
"~~~         #   #   #   #           ~~~\\n"
"~~~ ####### # # # ### # ##### # # # ~~~\\n"
"~~~     #       #         #   #     ~~~\\n"
"~~~~###   ### # # ### ### ###   # #~~~~\\n"
"~~~~~   #           # # #   # #   ~~~~~\\n"
"~~~~~## # # #  #### # # # # ### ##~~~~~\\n"
"~~~~~~#   #         #           #~~~~~~\\n"
"~~~~~~~###### # ###   # # # ####~~~~~~~\\n"
"~~~~~~~~#   # #         #     #~~~~~~~~\\n"
"~~~~~~~~~~# # # ### ## ## # #~~~~~~~~~~\\n"
"~~~~~~~~~~~   #             ~~~~~~~~~~~\\n"
"~~~~~~~~~~~~~~##### #####~~~~~~~~~~~~~~\\n"
"~~~~~~~~~~~~~~~~~~~S~~~~~~~~~~~~~~~~~~~\\n"
"~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
            PuzzleType::Commitment,
            {}, // switches
            {}, // gates
            {}, // pressurePlates
            {}, // oneWayPaths
            {}, // movingWalls
            {}, // sequenceLocks
            {}, // stateChanges
            {}, // temporaryPaths
            {}, // hiddenPaths
            {}, // decoyGoals
            { // commitmentZones
                { 1, {19, 3}, {20, 3} },
                { 2, {27, 31}, {28, 31} },
                { 3, {28, 11}, {27, 11} },
                { 4, {14, 17}, {13, 17} },
                { 5, {22, 4}, {22, 3} },
                { 6, {9, 21}, {10, 21} },
                { 7, {23, 20}, {23, 19} },
                { 8, {21, 27}, {21, 26} },
                { 9, {27, 29}, {27, 30} },
                { 10, {19, 20}, {19, 19} },
                { 11, {24, 3}, {23, 3} },
                { 12, {31, 26}, {31, 27} }
            },
            0, 0, // moveLimit, defaultChallengeId
            ObjectiveDefinition{
                4, "THE COMMITMENT RING", "Think before you act.", 
                { ObjectiveStep{1, "Navigate the Ring", false, false} }
            },
            {} // messages
        },
'''

with open('cpp/src/LevelManager.cpp', 'r', encoding='utf-8') as f:
    content = f.read()

# Insert before Level 5
search_str = '        {\n            5,\n            "05 — The Sunken Sanctuary",'
if search_str in content:
    content = content.replace(search_str, new_level + search_str)
    
    with open('cpp/src/LevelManager.cpp', 'w', encoding='utf-8') as f:
        f.write(content)
    print("Successfully inserted Level 4 into LevelManager.cpp")
else:
    print("Could not find Level 5 marker")
