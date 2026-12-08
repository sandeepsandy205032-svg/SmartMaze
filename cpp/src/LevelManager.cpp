#include "../include/LevelManager.h"
#include <algorithm>
#include <stdexcept>

LevelManager::LevelManager() {
    initializeFixedLevels();
    resetProgression();
}

void LevelManager::resetProgression() {
    int count = getLevelCount();
    unlockedLevels.assign(count, false);
    completedLevels.assign(count, false);

    // Level 01 is initially unlocked
    if (count > 0) {
        unlockedLevels[0] = true;
    }
}

void LevelManager::initializeFixedLevels() {
    levels = {
        // ACT I — DISCOVERY (15x15 & 17x17)
        {
            1,
            "01 — The Threshold",
            1,
            "###############\n"
            "#S  #         #\n"
            "### # ####### #\n"
            "#   # #     # #\n"
            "# ### # ### # #\n"
            "# #   #   #   #\n"
            "# # ##### #####\n"
            "# #     #     #\n"
            "# ##### #######\n"
            "#     #       #\n"
            "##### ####### #\n"
            "#     #     # #\n"
            "# ##### ### # #\n"
            "#       #    G#\n"
            "###############",
            PuzzleType::Basic,
            {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, 0
        },
        {
            2,
            "02 — BLIND MAZE",
            2,
"#######################################\n"
"########### #     #     # # ###########\n"
"########### ### ### ##### # ###########\n"
"######### #   # # # #       # #########\n"
"######### ### # # #   # ##### #########\n"
"#######           #           # #######\n"
"####### # ### # ### ########  # #######\n"
"#####   # # #   #     #           #####\n"
"######### # # ### ### # ####### # #####\n"
"###             #       #     # #  G###\n"
"### # ####  # ###  ## #####   # #######\n"
"#   #           #   # #         # # # #\n"
"####### ### # ### ########  ##### #   #\n"
"# # #   # # #           #             #\n"
"# # ##### # #  #### # #   #  ## ### ###\n"
"#           #   #     # #             #\n"
"# ### # ### #######  ## # ########### #\n"
"# #       # #                   #   # #\n"
"### # # #   # # ### ### ### ##### ### #\n"
"#   #         #   # # # #         #   #\n"
"##### # # #   # # #   ####### # # ### #\n"
"#       # #   #   #         # #     # #\n"
"####### # # ### ### ###  ###### #######\n"
"# # # # #   #       #     #           #\n"
"# # # ### ### # ### # # # ### # # ### #\n"
"#           # # #     # #     #     # #\n"
"##  ##### # # ### ### # ### ####### # #\n"
"#   #       #         #   # #       # #\n"
"####### ### ###   # # #  ## # ### #####\n"
"###     # # #   # #   #     #   #   ###\n"
"##### ### # ### ### ### ### # # # #####\n"
"#####         #   #   #     # # # #####\n"
"####### # ##### # # ### # ### #########\n"
"#######   #     # # #   #   #   #######\n"
"########### # # # #######   ###########\n"
"#########   #   #             #########\n"
"########### # # ##  ### ### ###########\n"
"###########   # #  S  # #   ###########\n"
"#######################################\n",
            PuzzleType::Basic,
            { SwitchDefinition{1, Position{13, 1}, 1, false} }, // switches
            { GateDefinition{1, Position{35, 9}, false} },      // gates
            {}, {}, {}, {}, {}, {}, {}, {}, {}, {},             // 10 remaining vector fields (12 total)
            0,  // moveLimit
            3,  // defaultChallengeId = 3 (Blind Maze)
            ObjectiveDefinition{
                "BLIND MAZE", "Find and activate the ancient mechanism to unseal the exit.",
                {
                    ObjectiveStep{1, "Activate the Ancient Mechanism", false, false},
                    ObjectiveStep{2, "Reach the Unsealed Exit Portal", false, false}
                }
            },
            {
                ContextualMessageDefinition{201, MessageCategory::DISCOVERY, "DARKNESS", "The path is visible only where you stand.", "UNDERSTOOD", -1, -1, "ENTER"}
            }
        },
        {
            3,
            "03 — THE SHIFTING GOAL",
            2,
"~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~\n"
"~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~\n"
"~~~~~~~~~~~~~~~~~~~#~~~~~~~~~~~~~~~~~~~\n"
"~~~~~~~~~~~~~~~~~~#G#~~~~~~~~~~~~~~~~~~\n"
"~~~~~~~~~~~~~~~~~~# #~~~~~~~~~~~~~~~~~~\n"
"~~~~~~~~~~~~~~~~#     #~~~~~~~~~~~~~~~~\n"
"~~~~~~~~~~~~~~~~~~~~# #~~~~~~~~~~~~~~~~\n"
"~~~~~~~~~~~~~~#     #   #~~~~~~~~~~~~~~\n"
"~~~~~~~~~~~~~~~~~~# ##  #~~~~~~~~~~~~~~\n"
"~~~~~~~~~~~~#   #       # #~~~~~~~~~~~~\n"
"~~~~~~~~~~~~#   ### ###   #~~~~~~~~~~~~\n"
"~~~~~~~~~~#         # #     #~~~~~~~~~~\n"
"~~~~~~~~~~~#  # ###   # # #~~~~~~~~~~~~\n"
"~~~~~~~~# #   #               #~~~~~~~~\n"
"~~~~~~~~# ###   ##### ### # # #~~~~~~~~\n"
"~~~~~~#             #           #~~~~~~\n"
"~~~~~~~~~~~~# # ### #  #   ## # #~~~~~~\n"
"~~~~#   #   #               #     #~~~~\n"
"~~~~~#    # #  ##   # # #   # #~~~~~~~~\n"
"~~#         #           #           #~~\n"
"~~~~~~~~~#  # # ###  ####  # ## #~~~~~~\n"
"~~~~#                 #       #   #~~~~\n"
"~~~~~#    # #  ##   # # #   # #~~~~~~~~\n"
"~~~~#   #   #               #     #~~~~\n"
"~~~~~~~~~~~~# # ### #  #   ## # #~~~~~~\n"
"~~~~~~#             #           #~~~~~~\n"
"~~~~~~~~# ###   ##### ### # # #~~~~~~~~\n"
"~~~~~~~~# #   #               #~~~~~~~~\n"
"~~~~~~~~~~~#  # ###   # # #~~~~~~~~~~~~\n"
"~~~~~~~~~~#         # #     #~~~~~~~~~~\n"
"~~~~~~~~~~~~#   ### ###   #~~~~~~~~~~~~\n"
"~~~~~~~~~~~~#   #       # #~~~~~~~~~~~~\n"
"~~~~~~~~~~~~~~~~~~# ##  #~~~~~~~~~~~~~~\n"
"~~~~~~~~~~~~~~#     #   #~~~~~~~~~~~~~~\n"
"~~~~~~~~~~~~~~~~~~~~# #~~~~~~~~~~~~~~~~\n"
"~~~~~~~~~~~~~~~~#     #~~~~~~~~~~~~~~~~\n"
"~~~~~~~~~~~~~~~~~~# #~~~~~~~~~~~~~~~~~~\n"
"~~~~~~~~~~~~~~~~~~#S#~~~~~~~~~~~~~~~~~~\n"
"~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~\n",
            PuzzleType::Shifting,
            {}, {}, {}, {}, {}, {}, {}, {}, {}, {},
            {}, // commitmentZones
            {}, // mirrorZones
            0,  // moveLimit
            7,  // defaultChallengeId = 7 (Shifting Goal)
            ObjectiveDefinition{
                "THE SHIFTING GOAL", "Some destinations are illusions. Stay alert.",
                {
                    ObjectiveStep{1, "Reach the center portal", false, false},
                    ObjectiveStep{2, "Find the new path", false, false}
                }
            },
            {
                ContextualMessageDefinition{301, MessageCategory::WORLD_CHANGE, "THE DESTINATION WAS A LIE", "FIND THE NEW PATH", "UNDERSTOOD", -1, -1, "WORLD_CHANGE"}
            }
        },

        {
            4,
            "04 — THE COMMITMENT RING",
            2,
"~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~\n"
"~~~~~~~~~~~~~~~~~~~G~~~~~~~~~~~~~~~~~~~\n"
"~~~~~~~~~~~~~~##### #####~~~~~~~~~~~~~~\n"
"~~~~~~~~~~~       # #   # # ~~~~~~~~~~~\n"
"~~~~~~~~~~# # ### # # # # # #~~~~~~~~~~\n"
"~~~~~~~~# # # #     #     #   #~~~~~~~~\n"
"~~~~~~~## ### ### ### # # ### ##~~~~~~~\n"
"~~~~~~#     #       #   # # # # #~~~~~~\n"
"~~~~~## ### # # ### # ##### # # ##~~~~~\n"
"~~~~~   # #     # #             # ~~~~~\n"
"~~~~##### # ##### # # #  ## # ### #~~~~\n"
"~~~     #   #         #         #   ~~~\n"
"~~~## # ### # ##### ##### # # ##### ~~~\n"
"~~~   #     #   #   #     # #       ~~~\n"
"~~# ######### # # ######### # ##### #~~\n"
"~~# #   #   #   #     #   #       # #~~\n"
"~~# # # # ### # # # ### # # # ##### #~~\n"
"~~#   # #     #   #     #   # #   # #~~\n"
"~~# ### ### # ##### ##### # ### # # #~~\n"
"~   #     # #   # #   #         # #   ~\n"
"~~##### # ### ###   ### # ### # #####~~\n"
"~~# #     #   #   # #       #   # # #~~\n"
"~~# # ##### ### ### ### ### # # # # #~~\n"
"~~# #     #   # #   #   #           #~~\n"
"~~# # # ### # # # # # ### ###### ## #~~\n"
"~~~             # #       #       # ~~~\n"
"~~~## ##### # # # ### ### # ### #   ~~~\n"
"~~~       #           # # #     # # ~~~\n"
"~~~~# ##### ### ### ### ### ##### #~~~~\n"
"~~~~~ #                   # #   # ~~~~~\n"
"~~~~~## ##### # ### # ##### # ####~~~~~\n"
"~~~~~~#     #   # #   #         #~~~~~~\n"
"~~~~~~~## # # # # ### # # # ####~~~~~~~\n"
"~~~~~~~~#     #   #   #   #   #~~~~~~~~\n"
"~~~~~~~~~~##### # ### # # ###~~~~~~~~~~\n"
"~~~~~~~~~~~             #   ~~~~~~~~~~~\n"
"~~~~~~~~~~~~~~##### #####~~~~~~~~~~~~~~\n"
"~~~~~~~~~~~~~~~~~~~S~~~~~~~~~~~~~~~~~~~\n"
"~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~\n",
            PuzzleType::Commitment,
            {}, {}, {}, {}, {}, {}, {}, {}, {}, {},
            {}, // commitmentZones
            {}, // mirrorZones
            0, 0, // moveLimit, defaultChallengeId
            ObjectiveDefinition{
                "THE COMMITMENT RING", "Think before you act. What you leave behind, you leave forever.",
                { ObjectiveStep{1, "Navigate the Ring", false, false} }
            },
            {} // messages
        },
        {
            5,
            "05 — HEART OF REFLECTION",
            3,
"~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~\n"
"~~~~~~~~~~######~~~~~~~######~~~~~~~~~~\n"
"~~~~~~~~## # # ####~### #  # ##~~~~~~~~\n"
"~~~~~~~#          #~#     #    #~~~~~~~\n"
"~~~~~~# # # ## ## #~# ### # # # #~~~~~~\n"
"~~~~~#        #   #~#   #   #    #~~~~~\n"
"~~~~~#####  # # # #~###  ###   ###~~~~~\n"
"~~~~#     #        #    #   #     #~~~~\n"
"~~~~# ### ###     # # #  ##   ##  #~~~~\n"
"~~~~#   #     #     #   #     #   #~~~~\n"
"~~~~##   #### #  ## ### # ### # ###~~~~\n"
"~~~~#   #       #  G  #   #       #~~~~\n"
"~~~~# ##  ## # # ## ## ###  ### # #~~~~\n"
"~~~~#   #     #   # #     #     # #~~~~\n"
"~~~~#    ## ### # ### # ## # #  # #~~~~\n"
"~~~~# # #   #   #     #     #   # #~~~~\n"
"~~~~# # ##### ########  ### #  ## #~~~~\n"
"~~~~# #         #     #   #     # #~~~~\n"
"~~~~# # ## #### #  ##  ##  # ###  #~~~~\n"
"~~~~#     #     # #   # # #       #~~~~\n"
"~~~~## ## ## ## # # ##  # # # # # #~~~~\n"
"~~~~~###    #   # #   #   # #  ###~~~~~\n"
"~~~~~~~~# # #   # # # ## ##   #~~~~~~~~\n"
"~~~~~~~~~##   # #       #   ##~~~~~~~~~\n"
"~~~~~~~~~~~# ## ###   # # ##~~~~~~~~~~~\n"
"~~~~~~~~~~~~#     #   #   #~~~~~~~~~~~~\n"
"~~~~~~~~~~~~~## # ###  ###~~~~~~~~~~~~~\n"
"~~~~~~~~~~~~~~~#    # ##~~~~~~~~~~~~~~~\n"
"~~~~~~~~~~~~~~~~# ### #~~~~~~~~~~~~~~~~\n"
"~~~~~~~~~~~~~~~~# #   #~~~~~~~~~~~~~~~~\n"
"~~~~~~~~~~~~~~~~~#  ##~~~~~~~~~~~~~~~~~\n"
"~~~~~~~~~~~~~~~~~## ##~~~~~~~~~~~~~~~~~\n"
"~~~~~~~~~~~~~~~~~~~ ~~~~~~~~~~~~~~~~~~~\n"
"~~~~~~~~~~~~~~~~~~~S~~~~~~~~~~~~~~~~~~~\n"
"~~~~~~~~~~~~~~~~~~~#~~~~~~~~~~~~~~~~~~~\n"
"~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~\n"
"~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~\n"
"~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~\n"
"~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~\n"
,
            PuzzleType::Reversible,
            {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},
            {}, // Full Mirror level wide: no separate zones
            0, 0,
            ObjectiveDefinition{
                "HEART OF REFLECTION", "Navigate the Ceremonial Heart with reversed controls.",
                { ObjectiveStep{ 1, "Reach the Ceremonial Core", false, false } }
            },
            {
                ContextualMessageDefinition{ 501, MessageCategory::DISCOVERY, "MIRROR MAZE", "YOUR MOVEMENT IS REVERSED.", "UNDERSTOOD", -1, -1, "MIRROR_ENTER" }
            }
        },
                {
            6,
            "06 — HUNTERS — TREASURE ESCAPE",
            3,
"~~~~~~~~~~~~###############~~~~~~~~~~~~\n"
"~~~~~~~~~~~~#     #      G#~~~~~~~~~~~~\n"
"~~~~~~~~~~~~# # ### ### ###~~~~~~~~~~~~\n"
"~~~~~~~~~~~~# #     #     #~~~~~~~~~~~~\n"
"~~~~~~~~~~~~# # # ### #####~~~~~~~~~~~~\n"
"~~~~~~~~~~~~# #       # # #~~~~~~~~~~~~\n"
"~~~~~~~~~~~~# ### ###   # #~~~~~~~~~~~~\n"
"~~~~~~~~~~~~#     # #   # #~~~~~~~~~~~~\n"
"~~~~~~~~~~~~##### # # ### #~~~~~~~~~~~~\n"
"~~~~~~~~~~~~#     # # #   #~~~~~~~~~~~~\n"
"~~~~~~~~~~~~##  # # # # # #~~~~~~~~~~~~\n"
"~~~~~~~~~~~~#   # #   # # #~~~~~~~~~~~~\n"
"#############     # ### # #############\n"
"#     #     # #     #       #         #\n"
"# #  ## ### ### ### # ##### #  #### ###\n"
"#       #     # # #   # #         #   #\n"
"#####   ##### ### # ### # # # # # # ###\n"
"#                   #     # # # #     #\n"
"### ######  ###   # # # ####### ##### #\n"
"#   # #               #       #   # # #\n"
"##### ## ######## # # # # # # # # # # #\n"
"# #   #   #       # #   #   #     # # #\n"
"# # #   # ### ### # # # ##### # #     #\n"
"#   #           #     #       #       #\n"
"# ### ## # ## ### ### # #  ####   ### #\n"
"#     #       #     #               # #\n"
"#############      #### # #############\n"
"~~~~~~~~~~~~# # #   #     #~~~~~~~~~~~~\n"
"~~~~~~~~~~~~# # # # # ### #~~~~~~~~~~~~\n"
"~~~~~~~~~~~~#   #         #~~~~~~~~~~~~\n"
"~~~~~~~~~~~~# # ####### # #~~~~~~~~~~~~\n"
"~~~~~~~~~~~~# #     #   # #~~~~~~~~~~~~\n"
"~~~~~~~~~~~~### ####### # #~~~~~~~~~~~~\n"
"~~~~~~~~~~~~#     #       #~~~~~~~~~~~~\n"
"~~~~~~~~~~~~# # ### # # # #~~~~~~~~~~~~\n"
"~~~~~~~~~~~~# #     #   # #~~~~~~~~~~~~\n"
"~~~~~~~~~~~~# #### ## # # #~~~~~~~~~~~~\n"
"~~~~~~~~~~~~# #    S      #~~~~~~~~~~~~\n"
"~~~~~~~~~~~~###############~~~~~~~~~~~~\n",
            PuzzleType::Hunters,
            {}, {}, {}, {}, {}, {}, {}, {}, {}, {},
            {}, // commitmentZones
            {}, // mirrorZones
            0, 0, // moveLimit, defaultChallengeId
            ObjectiveDefinition{
                "HUNTERS — TREASURE ESCAPE", "Infiltrate the ruined cross, avoid hunter patrols, and steal the treasure.",
                {
                    ObjectiveStep{1, "Infiltrate the Ruined Cross", false, true},
                    ObjectiveStep{2, "Steal the Ancient Treasure", false, true},
                    ObjectiveStep{3, "Escape to the Exit", false, false}
                }
            },
            {
                ContextualMessageDefinition{601, MessageCategory::DISCOVERY, "THE RUINS ARE NOT EMPTY", "Guardians patrol these corridors. Stay out of their sight.", "UNDERSTOOD", -1, -1, "ENTER"},
                ContextualMessageDefinition{602, MessageCategory::DISCOVERY, "THE TREASURE IS NEAR", "Stealing it will echo through the ruins.", "PROCEED", 3, 25, "PROXIMITY"}
            },
            true, // hasTreasure
            Position{1, 25}, // treasurePosition
            {
                // 3 x OUTER PATROL HUNTERS
                HunterDefinition{0, HunterRole::OUTER_PATROL, {17, 3}, {{17, 3}, {23, 3}, {21, 9}, {15, 9}}, 1.9f},
                HunterDefinition{1, HunterRole::OUTER_PATROL, {31, 15}, {{31, 15}, {35, 17}, {35, 23}, {29, 23}}, 1.9f},
                HunterDefinition{2, HunterRole::OUTER_PATROL, {23, 29}, {{23, 29}, {17, 29}, {17, 33}, {21, 33}}, 1.9f},
                // 2 x INNER PATROL HUNTERS
                HunterDefinition{3, HunterRole::INNER_PATROL, {17, 13}, {{17, 13}, {21, 13}, {21, 17}, {17, 17}}, 2.0f},
                HunterDefinition{4, HunterRole::INNER_PATROL, {17, 21}, {{17, 21}, {23, 21}, {23, 25}, {17, 25}}, 2.0f},
                // 2 x TREASURE GUARDS
                HunterDefinition{5, HunterRole::TREASURE_GUARD, {9, 17}, {{9, 17}, {11, 21}, {7, 23}, {7, 17}}, 2.1f},
                HunterDefinition{6, HunterRole::TREASURE_GUARD, {3, 23}, {{3, 23}, {5, 21}, {5, 25}, {3, 25}}, 2.1f},
                // 1 x ROAMING HUNTER
                HunterDefinition{7, HunterRole::ROAMING, {19, 15}, {{19, 15}, {27, 19}, {19, 23}, {15, 19}}, 2.0f}
            }
        },
        {
            7,
            "07 — HUNTERS & BLIND MAZE",
            4,
"#######################################\n"
"#                                     #\n"
"# ####### ######### ######### ####### #\n"
"# #                                 # #\n"
"# # ############### ############### # #\n"
"# # #                             # # #\n"
"# # # ####### ##### ##### ####### # # #\n"
"# # # #                         # # # #\n"
"# # # # ########### ########### # # # #\n"
"#   # # #                     # # #   #\n"
"# # # # # ##### ### ### ##### # # # # #\n"
"# # # # # #                 # # # # # #\n"
"# # # # # # ####### ####### # # # # # #\n"
"# # #   # # #             # # #   # # #\n"
"# # # # # # # ### # # ### # # # # # # #\n"
"# # # # #   # #         # #   # # # # #\n"
"# # # # # # # # ### ### # # # # # # # #\n"
"# # # # # # #   #     #   # # # # # # #\n"
"# # # # # # # # # # # # # # # # # # # #\n"
"# # #   # # #   # #G# # #   # # #   # #\n"
"# # # # # # # # # ### # # # # # # # # #\n"
"# # # # # # #   #     #   # # # # # # #\n"
"# # # # # # # # ####### # # # # # # # #\n"
"# # # # #   # #         # #   # # # # #\n"
"# # # # # # # ### # # ### # # # # # # #\n"
"# # #   # # #             # # #   # # #\n"
"# # # # # # ############### # # # # # #\n"
"# # # # # #                 # # # # # #\n"
"# # # # # ##### ####### ##### # # # # #\n"
"#   # # #                     # # #   #\n"
"# # # # ####################### # # # #\n"
"# # # #                         # # # #\n"
"# # # ####### ##### ##### ####### # # #\n"
"# # #                             # # #\n"
"# # ############################### # #\n"
"# #                                 # #\n"
"# ####### ################### ####### #\n"
"#S                                    #\n"
"#######################################\n",
            PuzzleType::Hunters,
            {}, {}, {}, {}, {}, {}, {}, {}, {}, {},
            {}, // commitmentZones
            {}, // mirrorZones
            0,  // moveLimit
            3,  // defaultChallengeId = 3 (Blind Maze)
            ObjectiveDefinition{
                "HUNTERS & BLIND MAZE", "Navigate the ancient ruined spiral, evade the 10 guardians, and reach the hidden goal.",
                {
                    ObjectiveStep{1, "Explore the Spiral Labyrinth", false, false},
                    ObjectiveStep{2, "Evade the 10 Ruin Guardians", false, false},
                    ObjectiveStep{3, "Discover and Reach the Hidden Goal", false, false}
                }
            },
            {
                ContextualMessageDefinition{701, MessageCategory::DISCOVERY, "ANCIENT RUINED SPIRAL", "10 guardians patrol these dark, winding corridors. Stay out of their sight.", "UNDERSTOOD", -1, -1, "ENTER"}
            },
            false, // hasTreasure
            Position{-1, -1}, // treasurePosition
            {
                // 4 x OUTER PATROL HUNTERS
                HunterDefinition{0, HunterRole::OUTER_PATROL, {1, 3}, {{1, 3}, {37, 3}, {37, 19}, {1, 19}}, 2.0f},
                HunterDefinition{1, HunterRole::OUTER_PATROL, {37, 35}, {{37, 35}, {1, 35}, {1, 19}, {37, 19}}, 2.0f},
                HunterDefinition{2, HunterRole::OUTER_PATROL, {3, 37}, {{3, 37}, {3, 1}, {19, 1}, {19, 37}}, 2.0f},
                HunterDefinition{3, HunterRole::OUTER_PATROL, {35, 1}, {{35, 1}, {35, 37}, {19, 37}, {19, 1}}, 2.0f},
                // 3 x MIDDLE PATROL HUNTERS
                HunterDefinition{4, HunterRole::OUTER_PATROL, {5, 5}, {{5, 5}, {33, 5}, {33, 33}, {5, 33}}, 2.0f},
                HunterDefinition{5, HunterRole::OUTER_PATROL, {33, 33}, {{33, 33}, {5, 33}, {5, 5}, {33, 5}}, 2.0f},
                HunterDefinition{6, HunterRole::INNER_PATROL, {9, 29}, {{9, 29}, {29, 29}, {29, 9}, {9, 9}}, 2.0f},
                // 2 x INNER PATROL HUNTERS
                HunterDefinition{7, HunterRole::INNER_PATROL, {13, 13}, {{13, 13}, {25, 13}, {25, 25}, {13, 25}}, 2.1f},
                HunterDefinition{8, HunterRole::INNER_PATROL, {25, 25}, {{25, 25}, {13, 25}, {13, 13}, {25, 13}}, 2.1f},
                // 1 x ROAMING HUNTER
                HunterDefinition{9, HunterRole::ROAMING, {17, 17}, {{17, 17}, {21, 17}, {21, 21}, {17, 21}}, 2.1f}
            }
        },
        {
            8,
            "08 — HUNTERS & MIRROR MAZE",
            4,
"#######################################\n"
"#                                     #\n"
"# ####### ######### ######### ####### #\n"
"# #                                 # #\n"
"# # ############### ############### # #\n"
"# # #                             # # #\n"
"# # # ####### ##### ##### ####### # # #\n"
"# # # #                         # # # #\n"
"# # # # ########### ########### # # # #\n"
"#   # # #                     # # #   #\n"
"# # # # # ##### ### ### ##### # # # # #\n"
"# # # # # #                 # # # # # #\n"
"# # # # # # ####### ####### # # # # # #\n"
"# # #   # # #             # # #   # # #\n"
"# # # # # # # ### # # ### # # # # # # #\n"
"# # # # #   # #         # #   # # # # #\n"
"# # # # # # # # ### ### # # # # # # # #\n"
"# # # # # # #   #     #   # # # # # # #\n"
"# # # # # # # # # # # # # # # # # # # #\n"
"# # #   # # #   # #G# # #   # # #   # #\n"
"# # # # # # # # # ### # # # # # # # # #\n"
"# # # # # # #   #     #   # # # # # # #\n"
"# # # # # # # # ####### # # # # # # # #\n"
"# # # # #   # #         # #   # # # # #\n"
"# # # # # # # ### # # ### # # # # # # #\n"
"# # #   # # #             # # #   # # #\n"
"# # # # # # ############### # # # # # #\n"
"# # # # # #                 # # # # # #\n"
"# # # # # ##### ####### ##### # # # # #\n"
"#   # # #                     # # #   #\n"
"# # # # ####################### # # # #\n"
"# # # #                         # # # #\n"
"# # # ####### ##### ##### ####### # # #\n"
"# # #                             # # #\n"
"# # ############################### # #\n"
"# #                                 # #\n"
"# ####### ################### ####### #\n"
"#S                                    #\n"
"#######################################\n",
            PuzzleType::Hunters,
            {}, {}, {}, {}, {}, {}, {}, {}, {}, {},
            {}, // commitmentZones
            {}, // mirrorZones
            0,  // moveLimit
            0,  // defaultChallengeId
            ObjectiveDefinition{
                "HUNTERS & MIRROR MAZE", "Navigate the nested diamond labyrinth while movement controls are mirrored and 12 guardians stalk your path.",
                {
                    ObjectiveStep{1, "Master the Mirrored Controls", false, false},
                    ObjectiveStep{2, "Evade the 12 Ruin Guardians", false, false},
                    ObjectiveStep{3, "Reach the Goal Core", false, false}
                }
            },
            {
                ContextualMessageDefinition{801, MessageCategory::DISCOVERY, "MIRRORED MOVEMENT", "Movement controls are reversed in this ancient chamber. 12 guardians patrol the halls.", "UNDERSTOOD", -1, -1, "ENTER"}
            },
            false, // hasTreasure
            Position{-1, -1}, // treasurePosition
            {
                // 4 x OUTER PATROL HUNTERS
                HunterDefinition{0, HunterRole::OUTER_PATROL, {1, 3}, {{1, 3}, {37, 3}, {37, 19}, {1, 19}}, 2.0f},
                HunterDefinition{1, HunterRole::OUTER_PATROL, {37, 35}, {{37, 35}, {1, 35}, {1, 19}, {37, 19}}, 2.0f},
                HunterDefinition{2, HunterRole::OUTER_PATROL, {3, 37}, {{3, 37}, {3, 1}, {19, 1}, {19, 37}}, 2.0f},
                HunterDefinition{3, HunterRole::OUTER_PATROL, {35, 1}, {{35, 1}, {35, 37}, {19, 37}, {19, 1}}, 2.0f},
                // 4 x MIDDLE PATROL HUNTERS
                HunterDefinition{4, HunterRole::OUTER_PATROL, {5, 5}, {{5, 5}, {33, 5}, {33, 33}, {5, 33}}, 2.0f},
                HunterDefinition{5, HunterRole::OUTER_PATROL, {33, 33}, {{33, 33}, {5, 33}, {5, 5}, {33, 5}}, 2.0f},
                HunterDefinition{6, HunterRole::INNER_PATROL, {9, 29}, {{9, 29}, {29, 29}, {29, 9}, {9, 9}}, 2.0f},
                HunterDefinition{7, HunterRole::INNER_PATROL, {29, 9}, {{29, 9}, {9, 9}, {9, 29}, {29, 29}}, 2.0f},
                // 3 x INNER PATROL HUNTERS
                HunterDefinition{8, HunterRole::INNER_PATROL, {13, 13}, {{13, 13}, {25, 13}, {25, 25}, {13, 25}}, 2.1f},
                HunterDefinition{9, HunterRole::INNER_PATROL, {25, 25}, {{25, 25}, {13, 25}, {13, 13}, {25, 13}}, 2.1f},
                HunterDefinition{10, HunterRole::INNER_PATROL, {17, 17}, {{17, 17}, {21, 17}, {21, 21}, {17, 21}}, 2.1f},
                // 1 x ROAMING HUNTER
                HunterDefinition{11, HunterRole::ROAMING, {19, 19}, {{19, 19}, {1, 19}, {37, 19}, {19, 1}}, 2.1f}
            },
            false, // hasDualWorld
            ""     // worldBData
        },
        {
            9,
            "09 — HUNTERS & DUAL WORLD",
            4,
"#######################################\n"
"#                                     #\n"
"# ####### ######### ######### ####### #\n"
"# #                                 # #\n"
"# # ############### ############### # #\n"
"# # #                             # # #\n"
"# # # ####### ##### ##### ####### # # #\n"
"# # # #                         # # # #\n"
"# # # # ########### ########### # # # #\n"
"#   # # #                     # # #   #\n"
"# # # # # ##### ### ### ##### # # # # #\n"
"# # # # # #                 # # # # # #\n"
"# # # # # # ####### ####### # # # # # #\n"
"# # #   # # #             # # #   # # #\n"
"# # # # # # # ### # # ### # # # # # # #\n"
"# # # # #   # #         # #   # # # # #\n"
"# # # # # # # # ### ### # # # # # # # #\n"
"# # # # # # #   #     #   # # # # # # #\n"
"# # # # # # # # # # # # # # # # # # # #\n"
"# # #   # # #   # #G# # #   # # #   # #\n"
"# # # # # # # # # ### # # # # # # # # #\n"
"# # # # # # #   #     #   # # # # # # #\n"
"# # # # # # # # ####### # # # # # # # #\n"
"# # # # #   # #         # #   # # # # #\n"
"# # # # # # # ### # # ### # # # # # # #\n"
"# # #   # # #             # # #   # # #\n"
"# # # # # # ############### # # # # # #\n"
"# # # # # #                 # # # # # #\n"
"# # # # # ##### ####### ##### # # # # #\n"
"#   # # #                     # # #   #\n"
"# # # # ####################### # # # #\n"
"# # # #                         # # # #\n"
"# # # ####### ##### ##### ####### # # #\n"
"# # #                             # # #\n"
"# # ############################### # #\n"
"# #                                 # #\n"
"# ####### ################### ####### #\n"
"#S                                    #\n"
"#######################################\n",
            PuzzleType::Hunters,
            {}, {}, {}, {}, {}, {}, {}, {}, {}, {},
            {}, // commitmentZones
            {}, // mirrorZones
            0,  // moveLimit
            0,  // defaultChallengeId
            ObjectiveDefinition{
                "HUNTERS & DUAL WORLD", "Navigate the two synchronized world states (Press Q) to evade 14 guardians and reach the exit.",
                {
                    ObjectiveStep{1, "Shift World States (Press Q)", false, false},
                    ObjectiveStep{2, "Evade the 14 Ruin Guardians", false, false},
                    ObjectiveStep{3, "Reach the Exit Portal", false, false}
                }
            },
            {
                ContextualMessageDefinition{901, MessageCategory::DISCOVERY, "DUAL WORLD SHIFT", "Two synchronized topologies exist. Press Q to shift between World A and World B.", "UNDERSTOOD", -1, -1, "ENTER"}
            },
            false, // hasTreasure
            Position{-1, -1}, // treasurePosition
            {
                // 5 x OUTER PATROL HUNTERS
                HunterDefinition{0, HunterRole::OUTER_PATROL, {1, 3}, {{1, 3}, {37, 3}, {37, 19}, {1, 19}}, 2.0f},
                HunterDefinition{1, HunterRole::OUTER_PATROL, {37, 35}, {{37, 35}, {1, 35}, {1, 19}, {37, 19}}, 2.0f},
                HunterDefinition{2, HunterRole::OUTER_PATROL, {3, 37}, {{3, 37}, {3, 1}, {19, 1}, {19, 37}}, 2.0f},
                HunterDefinition{3, HunterRole::OUTER_PATROL, {35, 1}, {{35, 1}, {35, 37}, {19, 37}, {19, 1}}, 2.0f},
                HunterDefinition{4, HunterRole::OUTER_PATROL, {19, 1}, {{19, 1}, {19, 37}, {37, 19}, {1, 19}}, 2.0f},
                // 4 x MIDDLE PATROL HUNTERS
                HunterDefinition{5, HunterRole::OUTER_PATROL, {19, 7}, {{19, 7}, {31, 19}, {19, 31}, {7, 19}}, 2.0f},
                HunterDefinition{6, HunterRole::OUTER_PATROL, {31, 19}, {{31, 19}, {19, 31}, {7, 19}, {19, 7}}, 2.0f},
                HunterDefinition{7, HunterRole::INNER_PATROL, {19, 31}, {{19, 31}, {7, 19}, {19, 7}, {31, 19}}, 2.0f},
                HunterDefinition{8, HunterRole::INNER_PATROL, {7, 19}, {{7, 19}, {19, 7}, {31, 19}, {19, 31}}, 2.0f},
                // 3 x INNER PATROL HUNTERS
                HunterDefinition{9, HunterRole::INNER_PATROL, {19, 13}, {{19, 13}, {25, 19}, {19, 25}, {13, 19}}, 2.1f},
                HunterDefinition{10, HunterRole::INNER_PATROL, {25, 19}, {{25, 19}, {19, 25}, {13, 19}, {19, 13}}, 2.1f},
                HunterDefinition{11, HunterRole::INNER_PATROL, {19, 25}, {{19, 25}, {13, 19}, {19, 13}, {25, 19}}, 2.1f},
                // 2 x ROAMING HUNTERS
                HunterDefinition{12, HunterRole::ROAMING, {13, 19}, {{13, 19}, {19, 13}, {25, 19}, {19, 25}}, 2.1f},
                HunterDefinition{13, HunterRole::ROAMING, {19, 19}, {{19, 19}, {1, 19}, {37, 19}, {19, 1}}, 2.1f}
            },
            true, // hasDualWorld
"#######################################\n"
"#                                     #\n"
"# ####### ######### ######### ####### #\n"
"# #                                 # #\n"
"# # ####### ############### ####### # #\n"
"# # #                             # # #\n"
"# # # ####### ##### ##### ####### # # #\n"
"# # # #                         # # # #\n"
"# # # # ########### ########### # # # #\n"
"#   # # #                     # # #   #\n"
"# # # # # ##### ### ### ##### # # # # #\n"
"# # # # # #                 # # # # # #\n"
"# # # # # # ####### ####### # # # # # #\n"
"# # #   # # #             # # #   # # #\n"
"# # # # # # # ### # # ### # # # # # # #\n"
"# # # # #   # #         # #   # # # # #\n"
"# # # # # # # # ### ### # # # # # # # #\n"
"# # # # # # #   #     #   # # # # # # #\n"
"# # # # # # # # # # # # # # # # # # # #\n"
"# # #   # # #   # #G# # #   # # #   # #\n"
"# # # # # # # # # ### # # # # # # # # #\n"
"# # # # # # #   #     #   # # # # # # #\n"
"# # # # # # # # ####### # # # # # # # #\n"
"# # # # #   # #         # #   # # # # #\n"
"# # # # # # # ### # # ### # # # # # # #\n"
"# # #   # # #             # # #   # # #\n"
"# # # # # # ############### # # # # # #\n"
"# # # # # #                 # # # # # #\n"
"# # # # # ##### ####### ##### # # # # #\n"
"#   # # #                     # # #   #\n"
"# # # # ####################### # # # #\n"
"# # # #                         # # # #\n"
"# # # ####### ##### ##### ####### # # #\n"
"# # #                             # # #\n"
"# # ####### ####################### # #\n"
"# #                                 # #\n"
"# ####### ################### ####### #\n"
"#S                                    #\n"
"#######################################\n"
        },
        {
            10,
            "10 — CONCENTRIC FORTRESS",
            5,
"#######################################\n"
"#                                     #\n"
"# ####### ######### ######### ####### #\n"
"# #                                 # #\n"
"# # ############### ############### # #\n"
"# # #                             # # #\n"
"# # # ####### ##### ##### ####### # # #\n"
"# # # #                         # # # #\n"
"# # # # ########### ########### # # # #\n"
"#   # # #                     # # #   #\n"
"# # # # # ##### ### ### ##### # # # # #\n"
"# # # # # #                 # # # # # #\n"
"# # # # # # ####### ####### # # # # # #\n"
"# # #   # # #             # # #   # # #\n"
"# # # # # # # ### # # ### # # # # # # #\n"
"# # # # #   # #         # #   # # # # #\n"
"# # # # # # # # ### ### # # # # # # # #\n"
"# # # # # # #   #     #   # # # # # # #\n"
"# # # # # # # # # # # # # # # # # # # #\n"
"# # #   # # #   # #G# # #   # # #   # #\n"
"# # # # # # # # # ### # # # # # # # # #\n"
"# # # # # # #   #     #   # # # # # # #\n"
"# # # # # # # # ####### # # # # # # # #\n"
"# # # # #   # #         # #   # # # # #\n"
"# # # # # # # ### # # ### # # # # # # #\n"
"# # #   # # #             # # #   # # #\n"
"# # # # # # ############### # # # # # #\n"
"# # # # # #                 # # # # # #\n"
"# # # # # ##### ####### ##### # # # # #\n"
"#   # # #                     # # #   #\n"
"# # # # ####################### # # # #\n"
"# # # #                         # # # #\n"
"# # # ####### ##### ##### ####### # # #\n"
"# # #                             # # #\n"
"# # ############################### # #\n"
"# #                                 # #\n"
"# ####### ################### ####### #\n"
"#S                                    #\n"
"#######################################\n",
            PuzzleType::Hunters,
            {}, {}, {}, {}, {}, {}, {}, {}, {}, {},
            {}, // commitmentZones
            {}, // mirrorZones
            0,  // moveLimit
            3,  // defaultChallengeId = 3 (Blind Maze)
            ObjectiveDefinition{
                "CONCENTRIC FORTRESS", "Master the final challenge: Darkness, mirrored controls, dual worlds (Q), and 16 ruin guardians.",
                {
                    ObjectiveStep{1, "Navigate Darkness & Mirrored Movement", false, false},
                    ObjectiveStep{2, "Shift World States (Press Q)", false, false},
                    ObjectiveStep{3, "Evade the 16 Ruin Guardians", false, false},
                    ObjectiveStep{4, "Conquer the Concentric Fortress", false, false}
                }
            },
            {
                ContextualMessageDefinition{1001, MessageCategory::DISCOVERY, "CONCENTRIC FORTRESS", "The ultimate labyrinth trial: Limited vision, reversed movement, dual world shifting (Q), and 16 guardians.", "CONQUER", -1, -1, "ENTER"}
            },
            false, // hasTreasure
            Position{-1, -1}, // treasurePosition
            {
                // 5 x OUTER PATROL HUNTERS
                HunterDefinition{0, HunterRole::OUTER_PATROL, {1, 3}, {{1, 3}, {37, 3}, {37, 19}, {1, 19}}, 2.0f},
                HunterDefinition{1, HunterRole::OUTER_PATROL, {37, 35}, {{37, 35}, {1, 35}, {1, 19}, {37, 19}}, 2.0f},
                HunterDefinition{2, HunterRole::OUTER_PATROL, {3, 37}, {{3, 37}, {3, 1}, {19, 1}, {19, 37}}, 2.0f},
                HunterDefinition{3, HunterRole::OUTER_PATROL, {35, 1}, {{35, 1}, {35, 37}, {19, 37}, {19, 1}}, 2.0f},
                HunterDefinition{4, HunterRole::OUTER_PATROL, {19, 1}, {{19, 1}, {19, 37}, {37, 19}, {1, 19}}, 2.0f},
                // 4 x MIDDLE PATROL HUNTERS
                HunterDefinition{5, HunterRole::OUTER_PATROL, {19, 8}, {{19, 8}, {30, 19}, {19, 30}, {8, 19}}, 2.0f},
                HunterDefinition{6, HunterRole::OUTER_PATROL, {30, 19}, {{30, 19}, {19, 30}, {8, 19}, {19, 8}}, 2.0f},
                HunterDefinition{7, HunterRole::INNER_PATROL, {19, 30}, {{19, 30}, {8, 19}, {19, 8}, {30, 19}}, 2.0f},
                HunterDefinition{8, HunterRole::INNER_PATROL, {8, 19}, {{8, 19}, {19, 8}, {30, 19}, {19, 30}}, 2.0f},
                // 4 x INNER PATROL HUNTERS
                HunterDefinition{9, HunterRole::INNER_PATROL, {19, 12}, {{19, 12}, {26, 19}, {19, 26}, {12, 19}}, 2.1f},
                HunterDefinition{10, HunterRole::INNER_PATROL, {26, 19}, {{26, 19}, {19, 26}, {12, 19}, {19, 12}}, 2.1f},
                HunterDefinition{11, HunterRole::INNER_PATROL, {19, 26}, {{19, 26}, {12, 19}, {19, 12}, {26, 19}}, 2.1f},
                HunterDefinition{12, HunterRole::INNER_PATROL, {12, 19}, {{12, 19}, {19, 12}, {26, 19}, {19, 26}}, 2.1f},
                // 2 x CENTRAL PATROL HUNTERS
                HunterDefinition{13, HunterRole::TREASURE_GUARD, {17, 19}, {{17, 19}, {19, 17}, {21, 19}, {19, 21}}, 2.2f},
                HunterDefinition{14, HunterRole::TREASURE_GUARD, {21, 19}, {{21, 19}, {19, 21}, {17, 19}, {19, 17}}, 2.2f},
                // 1 x ROAMING HUNTER
                HunterDefinition{15, HunterRole::ROAMING, {19, 19}, {{19, 19}, {1, 19}, {37, 19}, {19, 1}}, 2.1f}
            },
            true, // hasDualWorld
"#######################################\n"
"#                                     #\n"
"# ####### ######### ######### ####### #\n"
"# #                                 # #\n"
"# # ####### ############### ####### # #\n"
"# # #                             # # #\n"
"# # # ####### ##### ##### ####### # # #\n"
"# # # #                         # # # #\n"
"# # # # ########### ########### # # # #\n"
"#   # # #                     # # #   #\n"
"# # # # # ##### ### ### ##### # # # # #\n"
"# # # # # #                 # # # # # #\n"
"# # # # # # ####### ####### # # # # # #\n"
"# # #   # # #             # # #   # # #\n"
"# # # # # # # ### # # ### # # # # # # #\n"
"# # # # #   # #         # #   # # # # #\n"
"# # # # # # # # ### ### # # # # # # # #\n"
"# # # # # # #   #     #   # # # # # # #\n"
"# # # # # # # # # # # # # # # # # # # #\n"
"# # #   # # #   # #G# # #   # # #   # #\n"
"# # # # # # # # # ### # # # # # # # # #\n"
"# # # # # # #   #     #   # # # # # # #\n"
"# # # # # # # # ####### # # # # # # # #\n"
"# # # # #   # #         # #   # # # # #\n"
"# # # # # # # ### # # ### # # # # # # #\n"
"# # #   # # #             # # #   # # #\n"
"# # # # # # ############### # # # # # #\n"
"# # # # # #                 # # # # # #\n"
"# # # # # ##### ####### ##### # # # # #\n"
"#   # # #                     # # #   #\n"
"# # # # ####################### # # # #\n"
"# # # #                         # # # #\n"
"# # # ####### ##### ##### ####### # # #\n"
"# # #                             # # #\n"
"# # ####### ####################### # #\n"
"# #                                 # #\n"
"# ####### ################### ####### #\n"
"#S                                    #\n"
"#######################################\n"
        },

        // ACT II — CONVERGENCE (19x19 & 21x21)
        {
            11,
            "11 — Convergence I",
            4,
            "###################\n"
            "#S  #             #\n"
            "### # ########### #\n"
            "#   # #         # #\n"
            "# ### # ####### # #\n"
            "# #   # #     # # #\n"
            "# # ### # ### # # #\n"
            "# # #   # #   # # #\n"
            "# # # ### # ### # #\n"
            "# # #     #     # #\n"
            "# # ####### ##### #\n"
            "# #               #\n"
            "# ############### #\n"
            "#                 #\n"
            "################# #\n"
            "#                 #\n"
            "################# #\n"
            "#                G#\n"
            "###################",
            PuzzleType::Gate,
            { {1, {1, 13}, 1, false} },
            { {1, {17, 16}, false} },
            {},
            { {{2, 1}, OneWayDirection::RIGHT} },
            {}, {}, {}, {}, {}, {}, {}, {}, 0
        },
        {
            12,
            "12 — Convergence II",
            4,
            "###################\n"
            "#S  #             #\n"
            "### # ########### #\n"
            "#   # #         # #\n"
            "# ### # ####### # #\n"
            "# #   # #     # # #\n"
            "# # ### # ### # # #\n"
            "# # #   # #   # # #\n"
            "# # # ### # ### # #\n"
            "# # #     #     # #\n"
            "# # ####### ##### #\n"
            "# #               #\n"
            "# ############### #\n"
            "#                 #\n"
            "################# #\n"
            "#                 #\n"
            "################# #\n"
            "#                G#\n"
            "###################",
            PuzzleType::Shifting,
            {},
            { {1, {17, 16}, false} },
            { {1, {1, 13}, 1, true, false} },
            {},
            { {1, {10, 10}, 1, false} },
            {}, {},
            { {1, {17, 15}, {1, 13}, 25, false} },
            {}, {}, {}, {}, 0
        },
        {
            13,
            "13 — Convergence III",
            4,
            "###################\n"
            "#S  #             #\n"
            "### # ########### #\n"
            "#   # #         # #\n"
            "# ### # ####### # #\n"
            "# #   # #     # # #\n"
            "# # ### # ### # # #\n"
            "# # #   # #   # # #\n"
            "# # # ### # ### # #\n"
            "# # #     #     # #\n"
            "# # ####### ##### #\n"
            "# #               #\n"
            "# ############### #\n"
            "#                 #\n"
            "################# #\n"
            "#                 #\n"
            "################# #\n"
            "#                G#\n"
            "###################",
            PuzzleType::MultiState,
            { {1, {1, 13}, 1, false} },
            { {1, {17, 16}, false} },
            {}, {}, {}, {},
            { {1, {1, 17}, {{10, 10}}, {{10, 11}}, 0} },
            {}, {}, {}, {}, {}, 0
        },
        {
            14,
            "14 — Convergence IV",
            4,
            "###################\n"
            "#S  #             #\n"
            "### # ########### #\n"
            "#   # #         # #\n"
            "# ### # ####### # #\n"
            "# #   # #     # # #\n"
            "# # ### # ### # # #\n"
            "# # #   # #   # # #\n"
            "# # # ### # ### # #\n"
            "# # #     #     # #\n"
            "# # ####### ##### #\n"
            "# #               #\n"
            "# ############### #\n"
            "#                 #\n"
            "################# #\n"
            "#                 #\n"
            "################# #\n"
            "# #              G#\n"
            "###################",
            PuzzleType::Gate,
            {},
            { {1, {17, 16}, false} },
            {},
            { {{2, 1}, OneWayDirection::RIGHT} },
            {},
            { {1, {{1, 4}, {1, 9}, {1, 13}}, 1} },
            {}, {},
            { {1, {17, 15}, {1, 13}, false} }, {}, {}, {}, 0
        },
        {
            15,
            "15 — The Memory Chamber",
            4,
            "###################\n"
            "#S  #             #\n"
            "### # ########### #\n"
            "#   # #         # #\n"
            "# ### # ####### # #\n"
            "# #   # #     # # #\n"
            "# # ### # ### # # #\n"
            "# # #   # #   # # #\n"
            "# # # ### # ### # #\n"
            "# # #     #     # #\n"
            "# # ####### ##### #\n"
            "# #               #\n"
            "# ############### #\n"
            "#                 #\n"
            "################# #\n"
            "#                 #\n"
            "################# #\n"
            "#                G#\n"
            "###################",
            PuzzleType::Memory,
            {}, {}, {}, {}, {}, {},
            { {1, {1, 13}, {{9, 9}}, {{9, 10}}, 0} },
            {}, {}, {}, {}, {}, 0
        },
        {
            16,
            "16 — The Closing Path",
            5,
            "###################\n"
            "#S  #             #\n"
            "### # ########### #\n"
            "#   # #         # #\n"
            "# ### # ####### # #\n"
            "# #   # #     # # #\n"
            "# # ### # ### # # #\n"
            "# # #   # #   # # #\n"
            "# # # ### # ### # #\n"
            "# # #     #     # #\n"
            "# # ####### ##### #\n"
            "# #               #\n"
            "# ############### #\n"
            "#                 #\n"
            "################# #\n"
            "#                 #\n"
            "################# #\n"
            "#                G#\n"
            "###################",
            PuzzleType::Constraint,
            { {1, {1, 13}, 1, false} },
            { {1, {17, 16}, false} },
            {}, {}, {}, {}, {},
            { {1, {17, 15}, {1, 13}, 25, false} },
            {}, {}, {}, {}, 115
        },
        {
            17,
            "17 — The Unstable Sanctuary",
            5,
            "###################\n"
            "#S  #             #\n"
            "### # ########### #\n"
            "#   # #         # #\n"
            "# ### # ####### # #\n"
            "# #   # #     # # #\n"
            "# # ### # ### # # #\n"
            "# # #   # #   # # #\n"
            "# # # ### # ### # #\n"
            "# # #     #     # #\n"
            "# # ####### ##### #\n"
            "# #               #\n"
            "# ############### #\n"
            "#                 #\n"
            "################# #\n"
            "#                 #\n"
            "################# #\n"
            "#                G#\n"
            "###################",
            PuzzleType::MultiState,
            { {1, {1, 13}, 0, false} },
            {}, {}, {},
            { {1, {10, 10}, 1, false} },
            {},
            { {1, {1, 17}, {{12, 12}}, {{12, 13}}, 0} },
            {}, {}, {}, {}, {}, 0
        },

        // ACT III — MASTERY (21x21)
        {
            18,
            "18 — The Deep Convergence",
            5,
            "#####################\n"
            "#S  #               #\n"
            "### # ############# #\n"
            "#   # #           # #\n"
            "# ### # ######### # #\n"
            "# #   # #       # # #\n"
            "# # ### # ##### # # #\n"
            "# # #   # #   # # # #\n"
            "# # # ### # # # # # #\n"
            "# # # #   # # # # # #\n"
            "# # # # ### # # # # #\n"
            "# # # #     # # # # #\n"
            "# # # ####### # # # #\n"
            "# # #         # # # #\n"
            "# # ########### # # #\n"
            "# #             # # #\n"
            "# ############### # #\n"
            "#                 # #\n"
            "# ############### # #\n"
            "#                  G#\n"
            "#####################",
            PuzzleType::Mastery,
            { {1, {1, 15}, 1, false} },
            { {1, {19, 18}, false} },
            { {1, {1, 17}, 1, true, false} },
            { {{2, 1}, OneWayDirection::RIGHT} },
            { {1, {11, 11}, 1, false} },
            {}, {}, {}, {}, {}, {}, {}, 0
        },
        {
            19,
            "19 — The Maze Within",
            5,
            "#####################\n"
            "#S  #               #\n"
            "### # ############# #\n"
            "#   # #           # #\n"
            "# ### # ######### # #\n"
            "# #   # #       # # #\n"
            "# # ### # ##### # # #\n"
            "# # #   # #   # # # #\n"
            "# # # ### # # # # # #\n"
            "# # # #   # # # # # #\n"
            "# # # # ### # # # # #\n"
            "# # # #     # # # # #\n"
            "# # # ####### # # # #\n"
            "# # #         # # # #\n"
            "# # ########### # # #\n"
            "# #             # # #\n"
            "# ############### # #\n"
            "#                 # #\n"
            "# ############### # #\n"
            "# #                G#\n"
            "#####################",
            PuzzleType::Mastery,
            { {1, {1, 15}, 1, false} },
            { {1, {19, 18}, false} },
            {},
            { {{2, 1}, OneWayDirection::RIGHT} },
            {},
            { {1, {{1, 4}, {1, 9}, {1, 15}}, 1} },
            { {1, {10, 10}, {{14, 14}}, {{14, 15}}, 0} },
            {},
            { {1, {19, 17}, {1, 15}, false} }, {}, {}, {}, 0
        },
        {
            20,
            "20 — The Final Passage",
            5,
            "#####################\n"
            "#S  #               #\n"
            "### # ############# #\n"
            "#   # #           # #\n"
            "# ### # ######### # #\n"
            "# #   # #       # # #\n"
            "# # ### # ##### # # #\n"
            "# # #   # #   # # # #\n"
            "# # # ### # # # # # #\n"
            "# # # #   # # # # # #\n"
            "# # # # ### # # # # #\n"
            "# # # #     # # # # #\n"
            "# # # ####### # # # #\n"
            "# # #         # # # #\n"
            "# # ########### # # #\n"
            "# #             # # #\n"
            "# ############### # #\n"
            "#                 # #\n"
            "################# # #\n"
            "#                  G#\n"
            "#####################",
            PuzzleType::Mastery,
            { {1, {1, 15}, 1, false} },
            { {1, {19, 18}, false} },
            { {1, {1, 17}, 1, true, false} },
            { {{2, 1}, OneWayDirection::RIGHT} },
            { {1, {11, 11}, 1, false} },
            { {1, {{1, 4}, {1, 9}, {1, 15}}, 1} },
            { {1, {10, 10}, {{15, 15}}, {{15, 16}}, 0} },
            { {1, {19, 17}, {1, 15}, 25, false} },
            { {1, {19, 16}, {1, 15}, false} }, {}, {}, {}, 150
        }
    };
}

int LevelManager::getLevelCount() const {
    return static_cast<int>(levels.size());
}

bool LevelManager::isValidLevel(int levelId) const {
    return levelId >= 1 && levelId <= getLevelCount();
}

const LevelDefinition& LevelManager::getLevel(int levelId) const {
    if (!isValidLevel(levelId)) {
        throw std::out_of_range("Invalid Level ID: " + std::to_string(levelId));
    }
    return levels[levelId - 1];
}

const std::vector<LevelDefinition>& LevelManager::getAllLevels() const {
    return levels;
}

bool LevelManager::isLevelUnlocked(int levelId) const {
    if (!isValidLevel(levelId)) return false;
    return unlockedLevels[levelId - 1];
}

bool LevelManager::isLevelCompleted(int levelId) const {
    if (!isValidLevel(levelId)) return false;
    return completedLevels[levelId - 1];
}

bool LevelManager::completeLevel(int levelId) {
    if (!isValidLevel(levelId)) return false;
    completedLevels[levelId - 1] = true;
    if (levelId < getLevelCount()) {
        unlockedLevels[levelId] = true; // Unlock next level
    }
    return true;
}
