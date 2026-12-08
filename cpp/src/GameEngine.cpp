#include "../include/GameEngine.h"
#include "../include/MazeGenerator.h"
#include "../include/PathFinder.h"
#include <sstream>
#include <ctime>
#include <queue>
#include <iostream>

GameEngine::GameEngine() : state(GameState::PLAYING), currentLevelId(1), moveLimit(0) {
    loadLevel(1);
}

GameEngine::GameEngine(const Maze& mazeMap) : maze(mazeMap), state(GameState::PLAYING), currentLevelId(0), moveLimit(0) {
    Position start = maze.getStartPosition();
    player = Player(start.x, start.y);
}

void GameEngine::loadMaze(const Maze& mazeMap) {
    maze = mazeMap;
    Position start = maze.getStartPosition();
    player = Player(start.x, start.y);
    state = GameState::PLAYING;
    currentLevelId = 0;
    moveLimit = 0;
    runtimeSwitches.clear();
    runtimeGates.clear();
    runtimePressurePlates.clear();
    runtimeOneWayPaths.clear();
    runtimeMovingWalls.clear();
    runtimeSequenceLocks.clear();
    runtimeStateChanges.clear();
    runtimeTemporaryPaths.clear();
    runtimeHiddenPaths.clear();
    runtimeDecoys.clear();
    hunterEngine.reset();
}

bool GameEngine::loadLevel(int levelId) {
    if (levelId == 1) {
        int size = 39; // Clean 39x39 Mega Maze
        MazeGenerator gen((uint32_t)time(nullptr));
        Maze candidateMaze;
        gen.generate(size, size, candidateMaze);
        
        loadMaze(candidateMaze);
        currentLevelId = 1;
        
        // Ensure no puzzle mechanics exist
        runtimeSwitches.clear();
        runtimeGates.clear();
        runtimeSequenceLocks.clear();
        runtimeHiddenPaths.clear();
        hunterEngine.initialize({}, false, {-1, -1});
        
        // Restore Level 1 objective from LevelManager so narrative messages work
        LevelDefinition def = levelManager.getLevel(1);
        runtimeObjective = def.objective;
        levelMessages = def.messages;
        triggeredMessages.assign(levelMessages.size(), false);
        hasActiveMessage = false;

        // Auto-trigger ENTER level message if defined
        for (size_t i = 0; i < levelMessages.size(); ++i) {
            if (levelMessages[i].triggerType == "ENTER") {
                triggerMessageById(levelMessages[i].id);
                break;
            }
        }
        
        return true;
    }

    if (!levelManager.isValidLevel(levelId)) {
        return false;
    }
    return loadCustomLevel(levelManager.getLevel(levelId));
}

bool GameEngine::loadCustomLevel(const LevelDefinition& def) {
    // Convert multi-line ASCII string into std::vector<std::string>
    std::vector<std::string> asciiMap;
    std::stringstream ss(def.mazeData);
    std::string line;
    while (std::getline(ss, line)) {
        if (!line.empty() && line.back() == '\r') line.pop_back();
        if (!line.empty()) asciiMap.push_back(line);
    }

    if (asciiMap.empty()) return false;

    maze = Maze(asciiMap);
    mazeA = maze;
    dualWorldEnabled = def.hasDualWorld || def.id == 9 || def.id == 10;
    activeWorld = 0;
    if (dualWorldEnabled && !def.worldBData.empty()) {
        std::vector<std::string> asciiMapB;
        std::stringstream ssB(def.worldBData);
        std::string lineB;
        while (std::getline(ssB, lineB)) {
            if (!lineB.empty() && lineB.back() == '\r') lineB.pop_back();
            if (!lineB.empty()) asciiMapB.push_back(lineB);
        }
        if (!asciiMapB.empty()) {
            mazeB = Maze(asciiMapB);
        } else {
            mazeB = mazeA;
        }
    } else {
        mazeB = mazeA;
    }

    Position start = maze.getStartPosition();
    player = Player(start.x, start.y);
    state = GameState::PLAYING;
    currentLevelId = def.id;
    moveLimit = def.moveLimit;
    challengeState = ChallengeState(); // Reset challenge state on new level load

    // Auto-start default challenge if defined
    if (def.defaultChallengeId > 0) {
        initChallengeState(def.defaultChallengeId, def.id);
    }

    // Level 2 resets
    sanctuaryState = SanctuaryState::INITIAL;
    sanctuaryAttempts = 3;
    mistakeStateActive = false;
    mistakeRespawnX = start.x;
    mistakeRespawnY = start.y;

    // 1. Switches
    runtimeSwitches.clear();
    for (const auto& swDef : def.switches) {
        runtimeSwitches.push_back({swDef.id, swDef.position, swDef.targetGateId, swDef.initialStateActive});
    }

    // 2. Gates
    runtimeGates.clear();
    for (const auto& gDef : def.gates) {
        runtimeGates.push_back({gDef.id, gDef.position, gDef.initialStateOpen});
    }

    // 3. Pressure Plates
    runtimePressurePlates.clear();
    for (const auto& ppDef : def.pressurePlates) {
        runtimePressurePlates.push_back({ppDef.id, ppDef.position, ppDef.targetGateId, ppDef.isSticky, ppDef.initialStatePressed});
    }

    // 4. One-Way Passages
    runtimeOneWayPaths.clear();
    for (const auto& owDef : def.oneWayPaths) {
        runtimeOneWayPaths.push_back({owDef.position, owDef.allowedDirection});
    }

    // 5. Moving Walls
    runtimeMovingWalls.clear();
    for (const auto& mwDef : def.movingWalls) {
        runtimeMovingWalls.push_back({mwDef.id, mwDef.position, mwDef.triggerSwitchId, mwDef.initialStateRetracted});
    }

    // 6. Sequence Locks
    runtimeSequenceLocks.clear();
    for (const auto& seqDef : def.sequenceLocks) {
        runtimeSequenceLocks.push_back({seqDef.id, seqDef.runePositions, 0, seqDef.targetGateId, false});
    }

    // 7. State Changes
    runtimeStateChanges.clear();
    for (const auto& scDef : def.stateChanges) {
        runtimeStateChanges.push_back({scDef.id, scDef.triggerPosition, scDef.state0Walls, scDef.state1Walls, scDef.initialState});
    }

    // 8. Temporary Paths
    runtimeTemporaryPaths.clear();
    for (const auto& tpDef : def.temporaryPaths) {
        runtimeTemporaryPaths.push_back({tpDef.id, tpDef.position, tpDef.triggerPosition, tpDef.durationMoves, 0, tpDef.initialStateActive});
    }

    // 9. Hidden Paths
    runtimeHiddenPaths.clear();
    for (const auto& hpDef : def.hiddenPaths) {
        runtimeHiddenPaths.push_back({hpDef.id, hpDef.position, hpDef.triggerPosition, hpDef.initialStateRevealed});
    }

    // 10. Decoy Exits
    runtimeDecoys.clear();
    for (const auto& dcDef : def.decoyGoals) {
        runtimeDecoys.push_back({dcDef.id, dcDef.position});
    }

    // 10.5 Commitment Zones (static, for non-Level-4 use)
    runtimeCommitmentZones.clear();
    for (const auto& czDef : def.commitmentZones) {
        runtimeCommitmentZones.push_back({czDef.id, czDef.triggerPosition, czDef.affectedCells, 0});
    }

    // 10.7 Level 5 Mirror Zones
    runtimeMirrorZones.clear();
    for (const auto& mzDef : def.mirrorZones) {
        runtimeMirrorZones.push_back({mzDef.id, mzDef.type, mzDef.minX, mzDef.minY, mzDef.maxX, mzDef.maxY});
    }
    firstMirrorMessageSent = false;

    // 10.6 Level 4 Route Tracking — enabled only for Level 4
    routeSegments.clear();
    currentRouteSegment.clear();
    nextRouteSegmentId = 1;
    firstCollapseMessageSent = false;
    isLevelFailedFlag = false;
    routeTrackingEnabled = (def.id == 4);
    if (routeTrackingEnabled) {
        Position startPos = player.getPosition();
        currentRouteSegment.push_back(startPos);
    }

    // 11. Objective & Contextual Narrative Messages
    runtimeObjective = def.objective;

    if (def.id == 3) {
        runtimeObjective.mainTitle = "THE SHIFTING GOAL";
        runtimeObjective.mainDescription = "Some destinations are illusions. Stay alert.";
        runtimeObjective.steps.clear();
        runtimeObjective.steps.push_back(ObjectiveStep{1, "Reach the center portal", false, false});
        runtimeObjective.steps.push_back(ObjectiveStep{2, "Find the new path", false, false});
    }
    levelMessages = def.messages;
    triggeredMessages.assign(levelMessages.size(), false);
    hasActiveMessage = false;

    // Auto-trigger ENTER level message if defined
    for (size_t i = 0; i < levelMessages.size(); ++i) {
        if (levelMessages[i].triggerType == "ENTER") {
            triggerMessageById(levelMessages[i].id);
            break;
        }
    }

    // 10.8 Level 6+ Hunter & Treasure Squad Initialization
    hunterEngine.initialize(def.hunters, def.hasTreasure, def.treasurePosition);

    validatePuzzleReferences();
    
    resetVisibility();

    return true;
}

bool GameEngine::loadCustomMaze(const std::string& asciiData, int width, int height) {
    LevelDefinition customDef;
    customDef.id = 0;
    customDef.name = "Custom Labyrinth";
    customDef.difficulty = 1;
    customDef.mazeData = asciiData;
    customDef.puzzleType = PuzzleType::Basic;
    return loadCustomLevel(customDef);
}

void GameEngine::initChallengeState(int challengeId, int levelId) {
    challengeState = ChallengeState();
    challengeState.challengeId = challengeId;
    challengeState.levelId = levelId;

    switch (challengeId) {
        case 1: // TIME TRIAL
            challengeState.type = ChallengeType::TimeTrial;
            challengeState.timeLimitSeconds = (levelId <= 3) ? 45.0f : (levelId <= 10) ? 60.0f : (levelId <= 17) ? 80.0f : 110.0f;
            break;
        case 2: // MINIMAL MOVES
            challengeState.type = ChallengeType::MinimalMoves;
            challengeState.moveLimit = (levelId <= 3) ? 35 : (levelId <= 10) ? 55 : (levelId <= 17) ? 75 : 100;
            break;
        case 3: // BLIND MAZE
            challengeState.type = ChallengeType::BlindMaze;
            break;
        case 4: // NO MAP
            challengeState.type = ChallengeType::NoMap;
            break;
        case 5: // PERFECT RUN
            challengeState.type = ChallengeType::PerfectRun;
            challengeState.timeLimitSeconds = (levelId <= 3) ? 50.0f : (levelId <= 10) ? 70.0f : 95.0f;
            challengeState.moveLimit = (levelId <= 3) ? 40 : (levelId <= 10) ? 60 : 85;
            break;
        case 6: // UNKNOWN RULE
            challengeState.type = ChallengeType::UnknownRule;
            break;
        case 7: { // SHIFTING GOAL
            challengeState.type = ChallengeType::ShiftingGoal;
            challengeState.currentPhase = 1;
            
            // Generate Goal 2 via BFS
            int w = maze.getWidth();
            int h = maze.getHeight();
            Position startPos = maze.getStartPosition();
            Position goal1Pos = maze.getGoalPosition();
            
            std::vector<int> distFromGoal1(w * h, -1);
            struct Node { int x, y, dist; };
            std::vector<Node> q;
            q.push_back({goal1Pos.x, goal1Pos.y, 0});
            distFromGoal1[goal1Pos.y * w + goal1Pos.x] = 0;
            
            size_t head = 0;
            while (head < q.size()) {
                Node curr = q[head++];
                int dx[] = {0, 0, -1, 1};
                int dy[] = {-1, 1, 0, 0};
                for (int i = 0; i < 4; ++i) {
                    int nx = curr.x + dx[i];
                    int ny = curr.y + dy[i];
                    if (nx >= 0 && nx < w && ny >= 0 && ny < h) {
                        if (maze.isWalkable(nx, ny) && !isGateClosedAt(nx, ny) && distFromGoal1[ny * w + nx] == -1) {
                            distFromGoal1[ny * w + nx] = curr.dist + 1;
                            q.push_back({nx, ny, curr.dist + 1});
                        }
                    }
                }
            }
            
            std::vector<int> distFromStart(w * h, -1);
            q.clear();
            q.push_back({startPos.x, startPos.y, 0});
            distFromStart[startPos.y * w + startPos.x] = 0;
            head = 0;
            while (head < q.size()) {
                Node curr = q[head++];
                int dx[] = {0, 0, -1, 1};
                int dy[] = {-1, 1, 0, 0};
                for (int i = 0; i < 4; ++i) {
                    int nx = curr.x + dx[i];
                    int ny = curr.y + dy[i];
                    if (nx >= 0 && nx < w && ny >= 0 && ny < h) {
                        if (maze.isWalkable(nx, ny) && !isGateClosedAt(nx, ny) && distFromStart[ny * w + nx] == -1) {
                            distFromStart[ny * w + nx] = curr.dist + 1;
                            q.push_back({nx, ny, curr.dist + 1});
                        }
                    }
                }
            }
            
            int bestDist = -1;
            Position bestGoal2 = {-1, -1};
            
            for (int y = 0; y < h; ++y) {
                for (int x = 0; x < w; ++x) {
                    int d1 = distFromGoal1[y * w + x];
                    int dStart = distFromStart[y * w + x];
                    
                    if (d1 > -1 && dStart > -1) {
                        // Maximize distance from Goal1, ensuring it's not trivial from Start
                        if (d1 > bestDist && d1 > 5 && dStart > 5) {
                            bestDist = d1;
                            bestGoal2 = {x, y};
                        }
                    }
                }
            }
            
            if (bestGoal2.x != -1) {
                challengeState.goal2X = bestGoal2.x;
                challengeState.goal2Y = bestGoal2.y;
            } else {
                challengeState.goal2X = startPos.x;
                challengeState.goal2Y = startPos.y;
            }
            break;
        }
        default:
            challengeState.type = ChallengeType::None;
            break;
    }
}

bool GameEngine::startChallenge(int challengeId, int levelId) {
    if (!loadLevel(levelId)) return false;

    initChallengeState(challengeId, levelId);
    
    resetVisibility();
    return true;
}

void GameEngine::updateChallengeTime(float deltaSeconds) {
    if (!isChallengeActive() || challengeState.isCompleted || challengeState.isFailed) return;

    challengeState.elapsedTimeSeconds += deltaSeconds;

    if (challengeState.timeLimitSeconds > 0.0f && challengeState.elapsedTimeSeconds >= challengeState.timeLimitSeconds) {
        challengeState.isFailed = true;
    }
}

const ChallengeState& GameEngine::getChallengeState() const {
    return challengeState;
}

bool GameEngine::isChallengeActive() const {
    return challengeState.challengeId > 0 && challengeState.type != ChallengeType::None;
}

std::string GameEngine::calculateChallengeRank() const {
    if (!challengeState.isCompleted) return "F";

    if (challengeState.type == ChallengeType::TimeTrial) {
        float ratio = challengeState.elapsedTimeSeconds / (challengeState.timeLimitSeconds > 0 ? challengeState.timeLimitSeconds : 60.0f);
        if (ratio <= 0.50f) return "S";
        if (ratio <= 0.75f) return "A";
        if (ratio <= 0.95f) return "B";
        return "C";
    }

    if (challengeState.type == ChallengeType::MinimalMoves) {
        int extra = challengeState.movesTaken - (challengeState.moveLimit > 0 ? challengeState.moveLimit : 30);
        if (extra <= 0) return "S";
        if (extra <= 3) return "A";
        if (extra <= 7) return "B";
        return "C";
    }

    if (challengeState.type == ChallengeType::PerfectRun) {
        if (challengeState.invalidMoveAttempts == 0 && challengeState.elapsedTimeSeconds <= challengeState.timeLimitSeconds * 0.7f) return "S";
        if (challengeState.invalidMoveAttempts <= 1) return "A";
        if (challengeState.invalidMoveAttempts <= 3) return "B";
        return "C";
    }

    // Default for Blind, NoMap, UnknownRule
    if (player.getMoveCount() <= 40) return "S";
    if (player.getMoveCount() <= 65) return "A";
    if (player.getMoveCount() <= 90) return "B";
    return "C";
}

bool GameEngine::movePlayer(Direction dir) {
    if (state == GameState::WON) {
        return false;
    }

    if (isLevelFailedFlag) {
        return false;
    }

    if (isChallengeActive() && challengeState.isFailed) {
        return false;
    }

    if (moveLimit > 0 && player.getMoveCount() >= moveLimit) {
        return false;
    }

    if (isChallengeActive() && challengeState.moveLimit > 0 && player.getMoveCount() > challengeState.moveLimit) {
        challengeState.isFailed = true;
        return false;
    }

    int currentX = player.getX();
    int currentY = player.getY();

    // Check Level 5 Mirror Zone control transformation for player's CURRENT position
    MirrorZoneType activeMirror = getMirrorZoneTypeAt(currentX, currentY);
    Direction effectiveDir = transformDirectionForMirror(dir, activeMirror);

    if (currentLevelId == 5) {
        const char* inStr = (dir == Direction::UP) ? "W" : (dir == Direction::DOWN) ? "S" : (dir == Direction::LEFT) ? "A" : "D";
        const char* effStr = (effectiveDir == Direction::UP) ? "FORWARD" : (effectiveDir == Direction::DOWN) ? "BACKWARD" : (effectiveDir == Direction::LEFT) ? "LEFT" : "RIGHT";
        std::cout << "LEVEL 5 | MIRROR MODE = FULL | INPUT = " << inStr 
                  << " | EFFECTIVE DIRECTION = " << effStr 
                  << " | PLAYER: (" << currentX << "," << currentY << ")"
                  << " | GOAL: (" << maze.getGoalPosition().x << "," << maze.getGoalPosition().y << ")"
                  << std::endl;
    }

    int targetX = currentX;
    int targetY = currentY;

    switch (effectiveDir) {
        case Direction::UP: targetY--; break;
        case Direction::DOWN: targetY++; break;
        case Direction::LEFT: targetX--; break;
        case Direction::RIGHT: targetX++; break;
    }

    // Auxiliary lambda to record invalid move attempts for Perfect Run
    auto handleInvalidMove = [this]() {
        if (isChallengeActive()) {
            challengeState.invalidMoveAttempts++;
        }
        return false;
    };

    // 1. Boundary Check
    if (!maze.isInsideBounds(targetX, targetY)) {
        return handleInvalidMove();
    }

    // 2. Closed Gate Check -> rejects movement
    if (isGateClosedAt(targetX, targetY)) {
        return handleInvalidMove();
    }

    // 3. One-Way Passage Direction Check
    for (const auto& ow : runtimeOneWayPaths) {
        if ((ow.position.x == currentX && ow.position.y == currentY) ||
            (ow.position.x == targetX && ow.position.y == targetY)) {
            bool dirOk = false;
            if (ow.allowedDirection == OneWayDirection::UP && effectiveDir == Direction::UP) dirOk = true;
            if (ow.allowedDirection == OneWayDirection::DOWN && effectiveDir == Direction::DOWN) dirOk = true;
            if (ow.allowedDirection == OneWayDirection::LEFT && effectiveDir == Direction::LEFT) dirOk = true;
            if (ow.allowedDirection == OneWayDirection::RIGHT && effectiveDir == Direction::RIGHT) dirOk = true;
            if (!dirOk) return handleInvalidMove();
        }
    }

    // 4. Solid Moving Wall Check -> rejects movement if not retracted
    if (isMovingWallSolidAt(targetX, targetY)) {
        return handleInvalidMove();
    }

    // 5. Solid State Wall Check -> rejects movement if solid in current global state phase
    if (isStateWallSolidAt(targetX, targetY)) {
        return handleInvalidMove();
    }

    // 5.5 Solid Commitment Wall Check
    if (isCommitmentWallSolidAt(targetX, targetY)) {
        return handleInvalidMove();
    }

    // 6. Temporary Path Expiration Check
    for (const auto& tp : runtimeTemporaryPaths) {
        if (tp.position.x == targetX && tp.position.y == targetY && !tp.isActive) {
            return handleInvalidMove();
        }
    }

    // 7. Base Wall Collision Check (unless overridden by open gate or revealed hidden path)
    if (!isGateOpenAt(targetX, targetY) && !isHiddenPathRevealedAt(targetX, targetY)) {
        if (!maze.isWalkable(targetX, targetY)) {
            return handleInvalidMove();
        }
    }

    // 8. Execute Movement
    player.setPosition(targetX, targetY);
    player.incrementMoveCount();

    // First-time Level 5 Mirror Zone entry message
    if (currentLevelId == 5 && !firstMirrorMessageSent && getMirrorZoneTypeAt(targetX, targetY) != MirrorZoneType::NONE) {
        firstMirrorMessageSent = true;
        triggerMessage(MessageCategory::DISCOVERY, "MIRROR", "THE PATH RESPONDS DIFFERENTLY HERE.", "UNDERSTOOD");
    }

    // Level 6+ Hunter disturbance sound event on player movement
    hunterEngine.onPlayerMove(player.getPosition());
    if (currentLevelId == 6 && runtimeObjective.steps.size() > 0 && !runtimeObjective.steps[0].isCompleted) {
        runtimeObjective.steps[0].isCompleted = true;
    }

    if (isChallengeActive()) {
        challengeState.movesTaken = player.getMoveCount();
        
        if (challengeState.type == ChallengeType::UnknownRule) {
            int dirInt = static_cast<int>(dir);
            int oppDir = -1;
            if (dirInt == 0) oppDir = 1;
            else if (dirInt == 1) oppDir = 0;
            else if (dirInt == 2) oppDir = 3;
            else if (dirInt == 3) oppDir = 2;
            
            if (challengeState.lastMoveDir == oppDir) {
                challengeState.isFailed = true;
            }
            challengeState.lastMoveDir = dirInt;
        }
    }

    // 9. Step-On Mechanisms Processing
    // Proximity Message Triggers
    for (size_t i = 0; i < levelMessages.size(); ++i) {
        if (levelMessages[i].triggerType == "PROXIMITY" && !triggeredMessages[i]) {
            if (std::abs(targetX - levelMessages[i].triggerX) <= 1 && std::abs(targetY - levelMessages[i].triggerY) <= 1) {
                triggerMessageById(levelMessages[i].id);
                if (currentLevelId == 1) {
                    if (levelMessages[i].id == 2 && runtimeObjective.steps.size() > 0) runtimeObjective.steps[0].isDiscovered = true;
                    if (levelMessages[i].id == 3 && runtimeObjective.steps.size() > 1) runtimeObjective.steps[1].isDiscovered = true;
                    if (levelMessages[i].id == 4 && runtimeObjective.steps.size() > 2) runtimeObjective.steps[2].isDiscovered = true;
                }
            }
        }
    }

    // A. Switches
    for (auto& sw : runtimeSwitches) {
        if (sw.position.x == targetX && sw.position.y == targetY) {
            // Level 1 Mechanism B dependency check (Switch 2 requires Switch 1 to be active)
            if (currentLevelId == 1 && sw.id == 2) {
                bool switch1Active = false;
                for (const auto& s : runtimeSwitches) {
                    if (s.id == 1 && s.isActive) switch1Active = true;
                }

                if (!switch1Active) {
                    // Mechanism B rejected!
                    triggerMessage(MessageCategory::FAILURE, "CONFIGURATION REJECTED", "The settlement responds, but not every configuration is useful.", "");
                    continue;
                }
            }

            if (!sw.isActive) {
                sw.isActive = true;
                for (auto& gate : runtimeGates) {
                    if (gate.id == sw.targetGateId) gate.isOpen = true;
                }
                for (auto& mw : runtimeMovingWalls) {
                    if (mw.triggerSwitchId == sw.id) mw.isRetracted = !mw.isRetracted;
                }

                if (currentLevelId == 1) {
                    if (sw.id == 1) {
                        triggerMessage(MessageCategory::WORLD_CHANGE, "THE SETTLEMENT RESPONDED", "A structure in the distance has changed.", "");
                        if (runtimeObjective.steps.size() > 0) runtimeObjective.steps[0].isCompleted = true;
                    } else if (sw.id == 2) {
                        triggerMessage(MessageCategory::WORLD_CHANGE, "CROSSING RESTORED", "The path beyond the settlement is open.", "");
                        if (runtimeObjective.steps.size() > 1) runtimeObjective.steps[1].isCompleted = true;
                    }
                } else if (currentLevelId == 2) {
                    triggerMessage(MessageCategory::WORLD_CHANGE, "MECHANISM ACTIVATED", "THE GOAL IS UNSEALED.", "UNDERSTOOD");
                    if (runtimeObjective.steps.size() > 0) runtimeObjective.steps[0].isCompleted = true;
                    if (runtimeObjective.steps.size() > 1) runtimeObjective.steps[1].isDiscovered = true;
                }
            }
        }
    }

    // B. Pressure Plates
    // Step 1: Update pressed state of all plates based on player position
    for (auto& pp : runtimePressurePlates) {
        if (pp.position.x == targetX && pp.position.y == targetY) {
            pp.isPressed = true;
        } else if (!pp.isSticky) {
            pp.isPressed = false;
        }
    }

    // Step 2: Aggregate state per gate and apply
    for (auto& gate : runtimeGates) {
        bool anyTargetingPlateExists = false;
        bool anyTargetingPlatePressed = false;
        
        for (const auto& pp : runtimePressurePlates) {
            if (pp.targetGateId == gate.id) {
                anyTargetingPlateExists = true;
                if (pp.isPressed) {
                    anyTargetingPlatePressed = true;
                }
            }
        }
        
        if (anyTargetingPlateExists) {
            gate.isOpen = anyTargetingPlatePressed;
        }
    }

    // C. Sequence Locks
    for (auto& seq : runtimeSequenceLocks) {
        if (!seq.isUnlocked && seq.currentStep < seq.runePositions.size()) {
            bool steppedOnAnyRune = false;
            bool steppedOnCorrectRune = false;
            for (size_t i = 0; i < seq.runePositions.size(); ++i) {
                if (seq.runePositions[i].x == targetX && seq.runePositions[i].y == targetY) {
                    steppedOnAnyRune = true;
                    if (i == seq.currentStep) {
                        steppedOnCorrectRune = true;
                    }
                    break;
                }
            }

            if (steppedOnCorrectRune) {
                seq.currentStep++;
                if (seq.currentStep >= seq.runePositions.size()) {
                    seq.isUnlocked = true;
                    for (auto& gate : runtimeGates) {
                        if (gate.id == seq.targetGateId) gate.isOpen = true;
                    }
                    if (currentLevelId == 1) {
                        triggerMessage(MessageCategory::WORLD_CHANGE, "THE SETTLEMENT HAS RESPONDED", "The tower has moved.", "");
                        if (runtimeObjective.steps.size() > 2) runtimeObjective.steps[2].isCompleted = true;
                        if (runtimeObjective.steps.size() > 3) runtimeObjective.steps[3].isDiscovered = true;
                    }
                }
            } else if (steppedOnAnyRune) {
                // Stepped on a wrong rune for this lock, reset it!
                seq.currentStep = 0;
                triggerMessage(MessageCategory::FAILURE, "SEQUENCE REJECTED", "The sanctuary does not recognize this order.", "");
            }
        }
    }

    // D. State Change Triggers
    for (auto& sc : runtimeStateChanges) {
        if (sc.triggerPosition.x == targetX && sc.triggerPosition.y == targetY) {
            sc.currentState = (sc.currentState == 0) ? 1 : 0;
        }
    }

    // E. Temporary Path Triggers & Timers
    for (auto& tp : runtimeTemporaryPaths) {
        if (tp.triggerPosition.x == targetX && tp.triggerPosition.y == targetY) {
            tp.isActive = true;
            tp.movesRemaining = tp.durationMoves;
        } else if (tp.isActive && tp.movesRemaining > 0) {
            tp.movesRemaining--;
            if (tp.movesRemaining <= 0) {
                tp.isActive = false;
            }
        }
    }

    // F. Hidden Path Triggers
    for (auto& hp : runtimeHiddenPaths) {
        if (hp.triggerPosition.x == targetX && hp.triggerPosition.y == targetY) {
            if (!hp.isRevealed) {
                hp.isRevealed = true;
                if (currentLevelId == 1) {
                    // Force open Gate 4 for Level 1 dependency chain
                    for (auto& gate : runtimeGates) {
                        if (gate.id == 5) gate.isOpen = true;
                    }

                    triggerMessageById(5); // A PATH REMEMBERED
                    if (runtimeObjective.steps.size() > 3) runtimeObjective.steps[3].isCompleted = true;
                    if (runtimeObjective.steps.size() > 4) runtimeObjective.steps[4].isDiscovered = true;
                }
            }
        }
    }

    // G. Level 4 Route Tracking — player-route-based collapse
    if (routeTrackingEnabled) {
        // Add this cell to current route segment if not already there
        bool alreadyInSegment = false;
        for (const auto& c : currentRouteSegment) {
            if (c.x == targetX && c.y == targetY) { alreadyInSegment = true; break; }
        }
        if (!alreadyInSegment) {
            currentRouteSegment.push_back({targetX, targetY});
        }

        // Check if the new position is a junction (3+ walkable neighbors)
        if (isJunction(targetX, targetY)) {
            // Count which way(s) the player could go from here (excluding collapsed cells and where they came from)
            int dx[] = {0, 0, -1, 1};
            int dy[] = {-1, 1, 0, 0};

            // Count how many valid exits exist from this junction
            int validExits = 0;
            for (int d = 0; d < 4; ++d) {
                int nx = targetX + dx[d];
                int ny = targetY + dy[d];
                if (!maze.isInsideBounds(nx, ny)) continue;
                if (!maze.isWalkable(nx, ny)) continue;
                if (isCellCollapsed(nx, ny)) continue;
                validExits++;
            }

            // Detect if the current segment has meaningful length (player came through a corridor)
            // and is now entering a junction from a direction not in the current segment
            if (currentRouteSegment.size() >= 2 && validExits >= 2) {
                // Check whether the previous cell in currentRouteSegment is different from "back"
                // Commit if the player just entered this junction for the first time this segment
                bool junctionIsLastCell = (currentRouteSegment.back().x == targetX && currentRouteSegment.back().y == targetY);

                // The junction is already appended above. Now look at prior cell to decide if we 
                // need to commit. We commit if there's a segment before this junction.
                if (currentRouteSegment.size() >= 3) {
                    // Check if the second-to-last cell was NOT a junction (i.e. we just arrived)
                    // This prevents re-committing on every step inside a junction region
                    size_t prevIdx = currentRouteSegment.size() - 2;
                    Position prevCell = currentRouteSegment[prevIdx];
                    if (!isJunction(prevCell.x, prevCell.y)) {
                        // We arrived at a new junction from a corridor — commit the previous corridor
                        commitCurrentRouteSegment();

                        // Send collapse message the first time
                        if (!firstCollapseMessageSent) {
                            firstCollapseMessageSent = true;
                            triggerMessage(MessageCategory::WORLD_CHANGE,
                                "PATH COLLAPSED",
                                "THE ROUTE BEHIND YOU HAS FALLEN.");
                        }
                    }
                }
            }
        }
        
        // Solvability check after player movement / route tracking on Level 4
        checkLevel4Solvability();
    }

    // G2. Static Commitment Zone Trigger (non-Level-4 levels)
    if (!routeTrackingEnabled) {
        bool commitmentActivated = false;
        for (auto& cz : runtimeCommitmentZones) {
            if (cz.state == 0 && cz.triggerPosition.x == targetX && cz.triggerPosition.y == targetY) {
                cz.state = 1; // COLLAPSING
                commitmentActivated = true;
            }
        }
    }

    // 10. Goal Detection Check
    bool reachedActiveGoal = false;
    
    if (challengeState.type == ChallengeType::ShiftingGoal) {
        if (challengeState.currentPhase == 1) {
            if (player.getPosition() == maze.getGoalPosition()) {
                challengeState.currentPhase = 2;
                triggerMessage(MessageCategory::WORLD_CHANGE, "THE DESTINATION WAS A LIE", "FIND THE NEW PATH", "");
                
                // Update Objective if exists
                if (runtimeObjective.steps.size() > 0) {
                    runtimeObjective.steps[0].isCompleted = true;
                    if (runtimeObjective.steps.size() > 1) {
                        runtimeObjective.steps[1].isDiscovered = true;
                    }
                }
            }
        } else if (challengeState.currentPhase == 2) {
            if (player.getX() == challengeState.goal2X && player.getY() == challengeState.goal2Y) {
                reachedActiveGoal = true;
            }
        }
    } else if (hunterEngine.hasTreasure()) {
        // Level 6+ Treasure Escapement Rule
        if (player.getPosition() == maze.getGoalPosition()) {
            if (hunterEngine.isTreasureStolen()) {
                reachedActiveGoal = true;
                if (runtimeObjective.steps.size() > 2) {
                    runtimeObjective.steps[2].isCompleted = true;
                }
            } else {
                triggerMessage(MessageCategory::OBSTACLE, "THE EXIT IS SEALED", "You must steal the treasure before the ruins will allow your escape.", "UNDERSTOOD");
            }
        }
    } else if (currentLevelId == 2) {
        if (player.getPosition() == maze.getGoalPosition()) {
            bool mechanismActive = false;
            for (const auto& sw : runtimeSwitches) {
                if (sw.id == 1 && sw.isActive) mechanismActive = true;
            }
            if (mechanismActive) {
                reachedActiveGoal = true;
                if (runtimeObjective.steps.size() > 1) {
                    runtimeObjective.steps[1].isCompleted = true;
                }
            } else {
                triggerMessage(MessageCategory::OBSTACLE, "GOAL IS SEALED", "You must activate the ancient mechanism before the exit will unseal.", "UNDERSTOOD");
            }
        }
    } else {
        if (player.getPosition() == maze.getGoalPosition()) {
            reachedActiveGoal = true;
        }
    }

    if (reachedActiveGoal) {
        state = GameState::WON;
        isLevelFailedFlag = false;
        hunterEngine.clearPlayerCaught();
        if (currentLevelId > 0) {
            levelManager.completeLevel(currentLevelId);
        }
        if (isChallengeActive()) {
            challengeState.isCompleted = true;
            challengeState.isFailed = false;
            challengeState.rank = calculateChallengeRank();
            if (challengeState.type == ChallengeType::ShiftingGoal && runtimeObjective.steps.size() > 1) {
                runtimeObjective.steps[1].isCompleted = true;
            }
        }
        if (currentLevelId == 7) {
            for (auto& step : runtimeObjective.steps) {
                step.isCompleted = true;
            }
        }
    } else {
        if (isChallengeActive() && challengeState.moveLimit > 0 && player.getMoveCount() >= challengeState.moveLimit) {
            challengeState.isFailed = true;
        }
    }
    
    if (challengeState.type == ChallengeType::BlindMaze) {
        updateVisibilityMask();
    }

    return true;
}

const Maze& GameEngine::getMaze() const { return maze; }
const Player& GameEngine::getPlayer() const { return player; }
GameState GameEngine::getGameState() const { return state; }
bool GameEngine::isWon() const { return state == GameState::WON; }
int GameEngine::getCurrentLevelId() const { return currentLevelId; }
LevelManager& GameEngine::getLevelManager() { return levelManager; }
const LevelManager& GameEngine::getLevelManager() const { return levelManager; }

const std::vector<RuntimeSwitchState>& GameEngine::getSwitches() const { return runtimeSwitches; }
const std::vector<RuntimeGateState>& GameEngine::getGates() const { return runtimeGates; }
const std::vector<RuntimePressurePlateState>& GameEngine::getPressurePlates() const { return runtimePressurePlates; }
const std::vector<RuntimeOneWayState>& GameEngine::getOneWayPaths() const { return runtimeOneWayPaths; }
const std::vector<RuntimeMovingWallState>& GameEngine::getMovingWalls() const { return runtimeMovingWalls; }
const std::vector<RuntimeSequenceLockState>& GameEngine::getSequenceLocks() const { return runtimeSequenceLocks; }
const std::vector<RuntimeStateChangeState>& GameEngine::getStateChanges() const { return runtimeStateChanges; }
const std::vector<RuntimeTemporaryPathState>& GameEngine::getTemporaryPaths() const { return runtimeTemporaryPaths; }
const std::vector<RuntimeHiddenPathState>& GameEngine::getHiddenPaths() const { return runtimeHiddenPaths; }
const std::vector<RuntimeDecoyState>& GameEngine::getDecoys() const { return runtimeDecoys; }

const std::vector<RuntimeCommitmentZoneState>& GameEngine::getCommitmentZones() const {
    return runtimeCommitmentZones;
}

int GameEngine::getMoveLimit() const { return moveLimit; }
int GameEngine::getMovesRemaining() const {
    if (moveLimit <= 0) return -1;
    return moveLimit - player.getMoveCount();
}

bool GameEngine::isGateClosedAt(int x, int y) const {
    for (const auto& g : runtimeGates) {
        if (g.position.x == x && g.position.y == y && !g.isOpen) return true;
    }
    return false;
}

bool GameEngine::isGateOpenAt(int x, int y) const {
    for (const auto& g : runtimeGates) {
        if (g.position.x == x && g.position.y == y && g.isOpen) return true;
    }
    return false;
}

bool GameEngine::isSwitchActiveAt(int x, int y) const {
    for (const auto& sw : runtimeSwitches) {
        if (sw.position.x == x && sw.position.y == y && sw.isActive) return true;
    }
    return false;
}

bool GameEngine::isPressurePlatePressedAt(int x, int y) const {
    for (const auto& pp : runtimePressurePlates) {
        if (pp.position.x == x && pp.position.y == y && pp.isPressed) return true;
    }
    return false;
}

bool GameEngine::isMovingWallSolidAt(int x, int y) const {
    for (const auto& mw : runtimeMovingWalls) {
        if (mw.position.x == x && mw.position.y == y && !mw.isRetracted) return true;
    }
    return false;
}

bool GameEngine::isStateWallSolidAt(int x, int y) const {
    for (const auto& sc : runtimeStateChanges) {
        const auto& activeWalls = (sc.currentState == 0) ? sc.state0Walls : sc.state1Walls;
        for (const auto& pos : activeWalls) {
            if (pos.x == x && pos.y == y) return true;
        }
    }
    return false;
}

bool GameEngine::isCommitmentWallSolidAt(int x, int y) const {
    // Static commitment zones (used by non-Level-4 levels)
    for (const auto& cz : runtimeCommitmentZones) {
        if (cz.state > 0) { // 1=COLLAPSING, 2=COLLAPSED
            for (const auto& pos : cz.affectedCells) {
                if (pos.x == x && pos.y == y) {
                    return true;
                }
            }
        }
    }
    // Level 4 dynamic route segments — collapsed segments block movement
    for (const auto& seg : routeSegments) {
        if (seg.state >= 1) { // COLLAPSING or COLLAPSED both block
            for (const auto& pos : seg.cells) {
                if (pos.x == x && pos.y == y) {
                    return true;
                }
            }
        }
    }
    return false;
}

// --- Level 4 Route Tracking Helpers ---

int GameEngine::countWalkableNeighbors(int x, int y) const {
    int dx[] = {0, 0, -1, 1};
    int dy[] = {-1, 1, 0, 0};
    int count = 0;
    for (int d = 0; d < 4; ++d) {
        int nx = x + dx[d];
        int ny = y + dy[d];
        if (!maze.isInsideBounds(nx, ny)) continue;
        if (!maze.isWalkable(nx, ny)) continue;
        if (isCellCollapsed(nx, ny)) continue;
        count++;
    }
    return count;
}

bool GameEngine::isJunction(int x, int y) const {
    return countWalkableNeighbors(x, y) >= 3;
}

bool GameEngine::isCellCollapsed(int x, int y) const {
    for (const auto& seg : routeSegments) {
        if (seg.state >= 1) {
            for (const auto& pos : seg.cells) {
                if (pos.x == x && pos.y == y) return true;
            }
        }
    }
    return false;
}

void GameEngine::commitCurrentRouteSegment() {
    if (currentRouteSegment.empty()) return;

    // The last cell is the junction the player is currently standing in.
    // Do NOT include it in the collapsed segment (player is on it).
    // Create a segment from all cells EXCEPT the last one (the junction).
    std::vector<Position> collapseCells;
    size_t limit = currentRouteSegment.size();
    if (limit > 0) limit -= 1; // exclude the junction (last cell)
    for (size_t i = 0; i < limit; ++i) {
        collapseCells.push_back(currentRouteSegment[i]);
    }

    if (!collapseCells.empty()) {
        RouteSegment seg;
        seg.id = nextRouteSegmentId++;
        seg.cells = collapseCells;
        seg.state = 1; // COLLAPSING immediately
        routeSegments.push_back(seg);

        // Authoritative Level 4 Solvability Check after route collapse
        checkLevel4Solvability();
    }

    // Start a fresh segment from the junction
    Position junction = currentRouteSegment.back();
    currentRouteSegment.clear();
    currentRouteSegment.push_back(junction);
}

const std::vector<RouteSegment>& GameEngine::getRouteSegments() const {
    return routeSegments;
}

bool GameEngine::canMoveFromTo(int fromX, int fromY, int toX, int toY, Direction dir) const {
    if (!maze.isInsideBounds(toX, toY)) return false;

    if (isGateClosedAt(toX, toY)) return false;

    for (const auto& ow : runtimeOneWayPaths) {
        if ((ow.position.x == fromX && ow.position.y == fromY) ||
            (ow.position.x == toX && ow.position.y == toY)) {
            bool dirOk = false;
            if (ow.allowedDirection == OneWayDirection::UP && dir == Direction::UP) dirOk = true;
            if (ow.allowedDirection == OneWayDirection::DOWN && dir == Direction::DOWN) dirOk = true;
            if (ow.allowedDirection == OneWayDirection::LEFT && dir == Direction::LEFT) dirOk = true;
            if (ow.allowedDirection == OneWayDirection::RIGHT && dir == Direction::RIGHT) dirOk = true;
            if (!dirOk) return false;
        }
    }

    if (isMovingWallSolidAt(toX, toY)) return false;
    if (isStateWallSolidAt(toX, toY)) return false;
    if (isCommitmentWallSolidAt(toX, toY)) return false;

    for (const auto& tp : runtimeTemporaryPaths) {
        if (tp.position.x == toX && tp.position.y == toY && !tp.isActive) {
            return false;
        }
    }

    if (!isGateOpenAt(toX, toY) && !isHiddenPathRevealedAt(toX, toY)) {
        if (!maze.isWalkable(toX, toY)) return false;
    }

    return true;
}

bool GameEngine::checkLevel4Solvability() {
    if (!routeTrackingEnabled) return true; // Only Level 4

    Position startPos = player.getPosition();
    Position goalPos = maze.getGoalPosition();

    if (startPos.x == goalPos.x && startPos.y == goalPos.y) {
        isLevelFailedFlag = false;
        return true;
    }

    int w = maze.getWidth();
    int h = maze.getHeight();
    if (w <= 0 || h <= 0) return true;

    std::vector<bool> visited(w * h, false);
    std::queue<Position> q;

    q.push(startPos);
    if (startPos.y * w + startPos.x < (int)visited.size()) {
        visited[startPos.y * w + startPos.x] = true;
    }

    int dx[] = {0, 0, -1, 1};
    int dy[] = {-1, 1, 0, 0};
    Direction dirs[] = {Direction::UP, Direction::DOWN, Direction::LEFT, Direction::RIGHT};

    bool reachable = false;

    while (!q.empty()) {
        Position curr = q.front();
        q.pop();

        if (curr.x == goalPos.x && curr.y == goalPos.y) {
            reachable = true;
            break;
        }

        for (int i = 0; i < 4; ++i) {
            int nx = curr.x + dx[i];
            int ny = curr.y + dy[i];

            if (!maze.isInsideBounds(nx, ny)) continue;

            int idx = ny * w + nx;
            if (visited[idx]) continue;

            if (!canMoveFromTo(curr.x, curr.y, nx, ny, dirs[i])) continue;

            visited[idx] = true;
            q.push({nx, ny});
        }
    }

    std::cout << "\n[DEBUG] ========================================" << std::endl;
    std::cout << "[DEBUG] LEVEL 4 TOPOLOGY CHANGED" << std::endl;
    std::cout << "[DEBUG] Player: (" << startPos.x << "," << startPos.y << ")" << std::endl;
    std::cout << "[DEBUG] Goal: (" << goalPos.x << "," << goalPos.y << ")" << std::endl;
    std::cout << "[DEBUG] Collapsed route segments: " << routeSegments.size() << std::endl;
    std::cout << "[DEBUG] BFS RESULT: " << (reachable ? "PATH FOUND" : "NO PATH") << std::endl;

    if (!reachable) {
        std::cout << "[DEBUG] LEVEL 4 FAILED" << std::endl;
        std::cout << "[DEBUG] FAILURE STATE SENT TO WASM/REACT" << std::endl;
        std::cout << "[DEBUG] ========================================\n" << std::endl;
        isLevelFailedFlag = true;
    } else {
        std::cout << "[DEBUG] ========================================\n" << std::endl;
        isLevelFailedFlag = false;
    }

    return reachable;
}

bool GameEngine::isLevelFailed() const {
    if (state == GameState::WON) return false;
    return isLevelFailedFlag || hunterEngine.isPlayerCaught();
}

bool GameEngine::isHiddenPathRevealedAt(int x, int y) const {
    for (const auto& hp : runtimeHiddenPaths) {
        if (hp.position.x == x && hp.position.y == y && hp.isRevealed) return true;
    }
    return false;
}

bool GameEngine::validatePuzzleReferences() const {
    for (const auto& sw : runtimeSwitches) {
        if (!maze.isInsideBounds(sw.position.x, sw.position.y)) return false;
    }
    for (const auto& g : runtimeGates) {
        if (!maze.isInsideBounds(g.position.x, g.position.y)) return false;
    }
    return true;
}

void GameEngine::reset() {
    Position start = maze.getStartPosition();
    player = Player(start.x, start.y);
    state = GameState::PLAYING;
    isLevelFailedFlag = false;
    hunterEngine.reset();

    if (currentLevelId > 0 && levelManager.isValidLevel(currentLevelId)) {
        loadLevel(currentLevelId);
    }
}

// Objective & Narrative Accessors & Triggers
const ObjectiveDefinition& GameEngine::getObjective() const {
    return runtimeObjective;
}

bool GameEngine::hasPendingMessage() const {
    return hasActiveMessage;
}

const ContextualMessageDefinition& GameEngine::getPendingMessage() const {
    return activeMessage;
}

void GameEngine::dismissPendingMessage() {
    hasActiveMessage = false;
}

void GameEngine::triggerMessageById(int messageId) {
    for (size_t i = 0; i < levelMessages.size(); ++i) {
        if (levelMessages[i].id == messageId) {
            activeMessage = levelMessages[i];
            hasActiveMessage = true;
            triggeredMessages[i] = true;
            break;
        }
    }
}

void GameEngine::triggerMessage(MessageCategory category, const std::string& title, const std::string& text, const std::string& buttonText) {
    activeMessage.id = 999;
    activeMessage.category = category;
    activeMessage.title = title;
    activeMessage.text = text;
    activeMessage.buttonText = buttonText;
    hasActiveMessage = true;
}

// ============================================================================
// LEVEL 2 (THE SUNKEN SANCTUARY) MECHANICS
// ============================================================================

SanctuaryState GameEngine::getSanctuaryState() const {
    return sanctuaryState;
}

int GameEngine::getSanctuaryAttempts() const {
    return sanctuaryAttempts;
}

bool GameEngine::isMistakeStateActive() const {
    return mistakeStateActive;
}

void GameEngine::triggerMistake() {
    mistakeStateActive = true;
    sanctuaryAttempts--;
    if (sanctuaryAttempts < 0) sanctuaryAttempts = 0;
}

void GameEngine::resetSanctuaryAttempt() {
    mistakeStateActive = false;
    player = Player(mistakeRespawnX, mistakeRespawnY);
    sanctuaryState = SanctuaryState::INITIAL;
    
    if (currentLevelId == 2) {
        for (auto& sw : runtimeSwitches) sw.isActive = false;
        for (auto& gt : runtimeGates) gt.isOpen = false;
    }
}

bool GameEngine::interact() {
    if (mistakeStateActive) return false;

    // Level 6+ Treasure Steal Mechanic
    if (hunterEngine.hasTreasure() && !hunterEngine.isTreasureStolen()) {
        if (hunterEngine.canStealTreasure(player.getPosition())) {
            bool ok = hunterEngine.stealTreasure(player.getPosition());
            if (ok) {
                if (runtimeObjective.steps.size() > 1) {
                    runtimeObjective.steps[1].isCompleted = true;
                }
                if (runtimeObjective.steps.size() > 2) {
                    runtimeObjective.steps[2].isDiscovered = true;
                }
                runtimeObjective.mainTitle = "ESCAPE THE RUINS";
                runtimeObjective.mainDescription = "The guardians have been alerted. Reach the exit.";
                triggerMessage(MessageCategory::WORLD_CHANGE, "TREASURE STOLEN", "The guardians have awakened. Run to the exit.", "RUN");
                return true;
            }
        }
    }

    if (currentLevelId != 2) return false; // Level 2 Sanctuary uses remainder of interact

    int px = player.getX();
    int py = player.getY();

    int targetSwitchId = -1;
    for (const auto& sw : runtimeSwitches) {
        int dx = std::abs(sw.position.x - px);
        int dy = std::abs(sw.position.y - py);
        if (dx <= 1 && dy <= 1) { // 1 tile radius
            targetSwitchId = sw.id;
            break;
        }
    }

    if (targetSwitchId == -1) return false;

    // Wheel (1), Pedestal (2), Seal (3)
    if (targetSwitchId == 1) {
        if (sanctuaryState == SanctuaryState::INITIAL) {
            sanctuaryState = SanctuaryState::WHEEL_ACTIVATED;
            for (auto& sw : runtimeSwitches) if (sw.id == 1) sw.isActive = true;
            for (auto& gt : runtimeGates) if (gt.id == 2) gt.isOpen = true;
            return true;
        } else if (sanctuaryState != SanctuaryState::WHEEL_ACTIVATED) {
            triggerMistake();
            return true;
        }
    } else if (targetSwitchId == 2) {
        if (sanctuaryState == SanctuaryState::WHEEL_ACTIVATED) {
            sanctuaryState = SanctuaryState::PEDESTAL_ACTIVATED;
            for (auto& sw : runtimeSwitches) if (sw.id == 2) sw.isActive = true;
            for (auto& gt : runtimeGates) if (gt.id == 3) gt.isOpen = true;
            return true;
        } else if (sanctuaryState != SanctuaryState::PEDESTAL_ACTIVATED) {
            triggerMistake();
            return true;
        }
    } else if (targetSwitchId == 3) {
        if (sanctuaryState == SanctuaryState::PEDESTAL_ACTIVATED) {
            sanctuaryState = SanctuaryState::FINAL_SEAL_UNLOCKED;
            for (auto& sw : runtimeSwitches) if (sw.id == 3) sw.isActive = true;
            for (auto& gt : runtimeGates) if (gt.id == 1) gt.isOpen = true;
            return true;
        } else if (sanctuaryState != SanctuaryState::FINAL_SEAL_UNLOCKED) {
            triggerMistake();
            return true;
        }
    }

    return false;
}

void GameEngine::resetVisibility() {
    int w = maze.getWidth();
    int h = maze.getHeight();
    if (w <= 0 || h <= 0) return;
    
    visibilityMask.assign(w * h, false);
    discoveredMap.assign(w * h, false);
    
    if (challengeState.type == ChallengeType::BlindMaze || currentLevelId == 2 || currentLevelId == 7 || currentLevelId == 10) {
        updateVisibilityMask();
    } else {
        visibilityMask.assign(w * h, true);
        discoveredMap.assign(w * h, true);
    }
}

void GameEngine::updateVisibilityMask() {
    if (challengeState.type != ChallengeType::BlindMaze && currentLevelId != 2 && currentLevelId != 7 && currentLevelId != 10) return;
    
    int w = maze.getWidth();
    int h = maze.getHeight();
    if (w <= 0 || h <= 0) return;
    
    visibilityMask.assign(w * h, false);
    
    int px = player.getX();
    int py = player.getY();
    
    struct Node { int x, y, dist; };
    std::vector<Node> queue;
    queue.push_back({px, py, 0});
    
    std::vector<bool> visited(w * h, false);
    if (py * w + px < visited.size()) {
        visited[py * w + px] = true;
    }
    
    size_t head = 0;
    while (head < queue.size()) {
        Node curr = queue[head++];
        
        if (curr.y * w + curr.x < visibilityMask.size()) {
            visibilityMask[curr.y * w + curr.x] = true;
            discoveredMap[curr.y * w + curr.x] = true;
        }
        
        if (curr.dist >= visibilityRadius) continue;
        
        char cell = maze.getCell(curr.x, curr.y);
        if (cell == '#' || cell == '~') continue;
        
        int dx[] = {0, 0, -1, 1};
        int dy[] = {-1, 1, 0, 0};
        for (int i = 0; i < 4; ++i) {
            int nx = curr.x + dx[i];
            int ny = curr.y + dy[i];
            if (nx >= 0 && nx < w && ny >= 0 && ny < h) {
                int idx = ny * w + nx;
                if (!visited[idx]) {
                    visited[idx] = true;
                    queue.push_back({nx, ny, curr.dist + 1});
                }
            }
        }
    }
}

bool GameEngine::isCellVisible(int x, int y) const {
    int w = maze.getWidth();
    int h = maze.getHeight();
    if (x < 0 || x >= w || y < 0 || y >= h) return false;
    if (visibilityMask.empty()) return true;
    return visibilityMask[y * w + x];
}

bool GameEngine::isCellDiscovered(int x, int y) const {
    int w = maze.getWidth();
    int h = maze.getHeight();
    if (x < 0 || x >= w || y < 0 || y >= h) return false;
    if (discoveredMap.empty()) return true;
    return discoveredMap[y * w + x];
}

// ============================================================================
// Level 5 Mirror Maze Implementation
// ============================================================================
MirrorZoneType GameEngine::getActiveMirrorZoneType() const {
    return getMirrorZoneTypeAt(player.getX(), player.getY());
}

MirrorZoneType GameEngine::getMirrorZoneTypeAt(int x, int y) const {
    if (currentLevelId == 5 || currentLevelId == 8 || currentLevelId == 10) {
        return MirrorZoneType::FULL;
    }
    for (const auto& zone : runtimeMirrorZones) {
        if (x >= zone.minX && x <= zone.maxX && y >= zone.minY && y <= zone.maxY) {
            return zone.type;
        }
    }
    return MirrorZoneType::NONE;
}

int GameEngine::getActiveMirrorZoneId() const {
    if (currentLevelId == 5) {
        return 1;
    }
    int px = player.getX();
    int py = player.getY();
    for (const auto& zone : runtimeMirrorZones) {
        if (px >= zone.minX && px <= zone.maxX && py >= zone.minY && py <= zone.maxY) {
            return zone.id;
        }
    }
    return 0;
}

int GameEngine::getMirrorZoneCount() const {
    return static_cast<int>(runtimeMirrorZones.size());
}

const std::vector<RuntimeMirrorZoneState>& GameEngine::getMirrorZones() const {
    return runtimeMirrorZones;
}

Direction GameEngine::transformDirectionForMirror(Direction inputDir, MirrorZoneType mirrorType) const {
    if (mirrorType == MirrorZoneType::NONE) {
        return inputDir;
    }
    
    if (mirrorType == MirrorZoneType::FULL) {
        // FULL MIRROR: UP <-> DOWN, LEFT <-> RIGHT
        switch (inputDir) {
            case Direction::UP: return Direction::DOWN;
            case Direction::DOWN: return Direction::UP;
            case Direction::LEFT: return Direction::RIGHT;
            case Direction::RIGHT: return Direction::LEFT;
        }
    } else if (mirrorType == MirrorZoneType::HORIZONTAL) {
        // HORIZONTAL MIRROR: LEFT <-> RIGHT (Forward/Backward unchanged)
        switch (inputDir) {
            case Direction::UP: return Direction::UP;
            case Direction::DOWN: return Direction::DOWN;
            case Direction::LEFT: return Direction::RIGHT;
            case Direction::RIGHT: return Direction::LEFT;
        }
    } else if (mirrorType == MirrorZoneType::VERTICAL) {
        // VERTICAL MIRROR: UP <-> DOWN (Left/Right unchanged)
        switch (inputDir) {
            case Direction::UP: return Direction::DOWN;
            case Direction::DOWN: return Direction::UP;
            case Direction::LEFT: return Direction::LEFT;
            case Direction::RIGHT: return Direction::RIGHT;
        }
    }
    
    return inputDir;
}

// ============================================================================
// Level 6+ Hunter Simulation API
// ============================================================================
void GameEngine::updateHunters(float deltaSeconds) {
    if (state == GameState::WON || isLevelFailed()) return;
    hunterEngine.update(deltaSeconds, player.getPosition(), maze);
    if (hunterEngine.isPlayerCaught()) {
        isLevelFailedFlag = true;
        triggerMessage(MessageCategory::FAILURE, "HUNTER DETECTED YOU", "You were caught by the guardians of the ruins.", "RESTART");
    }
}

HunterEngine& GameEngine::getHunterEngine() {
    return hunterEngine;
}

const HunterEngine& GameEngine::getHunterEngine() const {
    return hunterEngine;
}

// ============================================================================
// Level 9/10 Dual World API Implementation
// ============================================================================
bool GameEngine::toggleWorld() {
    if (!dualWorldEnabled || state == GameState::WON || isLevelFailed()) return false;
    int nextWorld = 1 - activeWorld;
    const Maze& nextMaze = (nextWorld == 0) ? mazeA : mazeB;

    int px = player.getX();
    int py = player.getY();

    if (!nextMaze.isWalkable(px, py) || isGateClosedAt(px, py) || isMovingWallSolidAt(px, py) || isCommitmentWallSolidAt(px, py)) {
        triggerMessage(MessageCategory::OBSTACLE, "WORLD SHIFT BLOCKED", "Your current location is solid wall in the alternate world.", "UNDERSTOOD");
        return false;
    }

    activeWorld = nextWorld;
    maze = nextMaze;

    if (currentLevelId == 10 || challengeState.type == ChallengeType::BlindMaze) {
        updateVisibilityMask();
    }

    const char* worldName = (activeWorld == 0) ? "WORLD A" : "WORLD B";
    const char* worldDesc = (activeWorld == 0) ? "Shifted into World A topology." : "Shifted into World B topology.";
    triggerMessage(MessageCategory::WORLD_CHANGE, worldName, worldDesc, "UNDERSTOOD");
    return true;
}

bool GameEngine::isDualWorldActive() const {
    return dualWorldEnabled;
}

int GameEngine::getActiveWorld() const {
    return activeWorld;
}


