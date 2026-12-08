#include "../include/GameEngine.h"
#include "../include/PuzzleValidator.h"
#include <vector>
#include <string>

#ifdef __EMSCRIPTEN__
#include <emscripten/emscripten.h>
#else
#define EMSCRIPTEN_KEEPALIVE
#endif

// Official SmartMaze Level 01 Labyrinth Map (11x11)
static const std::vector<std::string> LEVEL_01_MAP = {
    "###########",
    "#S  #     #",
    "### # ### #",
    "#     #   #",
    "# ##### ###",
    "# #       #",
    "# # ##### #",
    "#   #   # #",
    "### # # # #",
    "#   # #  G#",
    "###########"
};

static GameEngine* g_engine = nullptr;

extern "C" {

EMSCRIPTEN_KEEPALIVE
void initializeGame() {
    if (g_engine != nullptr) {
        delete g_engine;
        g_engine = nullptr;
    }
    g_engine = new GameEngine();
    g_engine->loadLevel(1);
}

EMSCRIPTEN_KEEPALIVE
int initializeLevel(int levelId) {
    if (g_engine == nullptr) {
        g_engine = new GameEngine();
    }
    return g_engine->loadLevel(levelId) ? 1 : 0;
}

EMSCRIPTEN_KEEPALIVE
int getCurrentLevelId() {
    if (!g_engine) return 1;
    return g_engine->getCurrentLevelId();
}

EMSCRIPTEN_KEEPALIVE
int getLevelCount() {
    if (!g_engine) {
        LevelManager mgr;
        return mgr.getLevelCount();
    }
    return g_engine->getLevelManager().getLevelCount();
}

EMSCRIPTEN_KEEPALIVE
int isLevelUnlocked(int levelId) {
    if (!g_engine) {
        LevelManager mgr;
        return mgr.isLevelUnlocked(levelId) ? 1 : 0;
    }
    return g_engine->getLevelManager().isLevelUnlocked(levelId) ? 1 : 0;
}

EMSCRIPTEN_KEEPALIVE
int isLevelCompleted(int levelId) {
    if (!g_engine) {
        LevelManager mgr;
        return mgr.isLevelCompleted(levelId) ? 1 : 0;
    }
    return g_engine->getLevelManager().isLevelCompleted(levelId) ? 1 : 0;
}

EMSCRIPTEN_KEEPALIVE
int completeLevel(int levelId) {
    if (!g_engine) return 0;
    return g_engine->getLevelManager().completeLevel(levelId) ? 1 : 0;
}

EMSCRIPTEN_KEEPALIVE
int getLevelDifficulty(int levelId) {
    if (!g_engine) return 1;
    return g_engine->getLevelManager().getLevel(levelId).difficulty;
}

EMSCRIPTEN_KEEPALIVE
int getLevelPuzzleType(int levelId) {
    if (!g_engine) return 0;
    return static_cast<int>(g_engine->getLevelManager().getLevel(levelId).puzzleType);
}

EMSCRIPTEN_KEEPALIVE
int movePlayer(int direction) {
    if (!g_engine) return 0;
    Direction dir;
    switch (direction) {
        case 0: dir = Direction::UP; break;
        case 1: dir = Direction::DOWN; break;
        case 2: dir = Direction::LEFT; break;
        case 3: dir = Direction::RIGHT; break;
        default: return 0;
    }
    return g_engine->movePlayer(dir) ? 1 : 0;
}

EMSCRIPTEN_KEEPALIVE
int getPlayerX() {
    if (!g_engine) return 0;
    return g_engine->getPlayer().getX();
}

EMSCRIPTEN_KEEPALIVE
int getPlayerY() {
    if (!g_engine) return 0;
    return g_engine->getPlayer().getY();
}

EMSCRIPTEN_KEEPALIVE
int getMoveCount() {
    if (!g_engine) return 0;
    return g_engine->getPlayer().getMoveCount();
}

EMSCRIPTEN_KEEPALIVE
int isWon() {
    if (!g_engine) return 0;
    return g_engine->isWon() ? 1 : 0;
}

EMSCRIPTEN_KEEPALIVE
int getActiveMirrorZoneType() {
    if (!g_engine) return 0;
    return static_cast<int>(g_engine->getActiveMirrorZoneType());
}

EMSCRIPTEN_KEEPALIVE
int getMirrorZoneTypeAt(int x, int y) {
    if (!g_engine) return 0;
    return static_cast<int>(g_engine->getMirrorZoneTypeAt(x, y));
}

EMSCRIPTEN_KEEPALIVE
int getActiveMirrorZoneId() {
    if (!g_engine) return 0;
    return g_engine->getActiveMirrorZoneId();
}

EMSCRIPTEN_KEEPALIVE
int getMirrorZoneCount() {
    if (!g_engine) return 0;
    return g_engine->getMirrorZoneCount();
}

EMSCRIPTEN_KEEPALIVE
int getMirrorZoneType(int index) {
    if (!g_engine) return 0;
    const auto& zones = g_engine->getMirrorZones();
    if (index < 0 || index >= static_cast<int>(zones.size())) return 0;
    return static_cast<int>(zones[index].type);
}

EMSCRIPTEN_KEEPALIVE
int getMirrorZoneMinX(int index) {
    if (!g_engine) return 0;
    const auto& zones = g_engine->getMirrorZones();
    if (index < 0 || index >= static_cast<int>(zones.size())) return 0;
    return zones[index].minX;
}

EMSCRIPTEN_KEEPALIVE
int getMirrorZoneMinY(int index) {
    if (!g_engine) return 0;
    const auto& zones = g_engine->getMirrorZones();
    if (index < 0 || index >= static_cast<int>(zones.size())) return 0;
    return zones[index].minY;
}

EMSCRIPTEN_KEEPALIVE
int getMirrorZoneMaxX(int index) {
    if (!g_engine) return 0;
    const auto& zones = g_engine->getMirrorZones();
    if (index < 0 || index >= static_cast<int>(zones.size())) return 0;
    return zones[index].maxX;
}

EMSCRIPTEN_KEEPALIVE
int getMirrorZoneMaxY(int index) {
    if (!g_engine) return 0;
    const auto& zones = g_engine->getMirrorZones();
    if (index < 0 || index >= static_cast<int>(zones.size())) return 0;
    return zones[index].maxY;
}

EMSCRIPTEN_KEEPALIVE
int getMazeWidth() {
    if (!g_engine) return 7;
    return g_engine->getMaze().getWidth();
}

EMSCRIPTEN_KEEPALIVE
int getMazeHeight() {
    if (!g_engine) return 7;
    return g_engine->getMaze().getHeight();
}

EMSCRIPTEN_KEEPALIVE
int getMazeStartX() {
    if (!g_engine) return 1;
    return g_engine->getMaze().getStartPosition().x;
}

EMSCRIPTEN_KEEPALIVE
int getMazeStartY() {
    if (!g_engine) return 1;
    return g_engine->getMaze().getStartPosition().y;
}

EMSCRIPTEN_KEEPALIVE
int getMazeGoalX() {
    if (!g_engine) return 5;
    if (g_engine->isChallengeActive() && g_engine->getChallengeState().type == ChallengeType::ShiftingGoal && g_engine->getChallengeState().currentPhase == 2) {
        return g_engine->getChallengeState().goal2X;
    }
    return g_engine->getMaze().getGoalPosition().x;
}

EMSCRIPTEN_KEEPALIVE
int getMazeGoalY() {
    if (!g_engine) return 5;
    if (g_engine->isChallengeActive() && g_engine->getChallengeState().type == ChallengeType::ShiftingGoal && g_engine->getChallengeState().currentPhase == 2) {
        return g_engine->getChallengeState().goal2Y;
    }
    return g_engine->getMaze().getGoalPosition().y;
}

EMSCRIPTEN_KEEPALIVE
int getMazeCell(int x, int y) {
    if (!g_engine) return 0;
    char c = g_engine->getMaze().getCell(x, y);
    if (c == '~') return 2;
    if (c == '#') return 1;
    return 0;
}

EMSCRIPTEN_KEEPALIVE
int getMazeCellVisible(int x, int y) {
    if (!g_engine) return 1;
    return g_engine->isCellVisible(x, y) ? 1 : 0;
}

EMSCRIPTEN_KEEPALIVE
int getMazeCellDiscovered(int x, int y) {
    if (!g_engine) return 1;
    return g_engine->isCellDiscovered(x, y) ? 1 : 0;
}

// ============================================================================
// Objective & Narrative Message WASM Exports
// ============================================================================

EMSCRIPTEN_KEEPALIVE
const char* getObjectiveTitle() {
    if (!g_engine) return "";
    return g_engine->getObjective().mainTitle.c_str();
}

EMSCRIPTEN_KEEPALIVE
const char* getObjectiveDescription() {
    if (!g_engine) return "";
    return g_engine->getObjective().mainDescription.c_str();
}

EMSCRIPTEN_KEEPALIVE
int getObjectiveStepCount() {
    if (!g_engine) return 0;
    return static_cast<int>(g_engine->getObjective().steps.size());
}

EMSCRIPTEN_KEEPALIVE
const char* getObjectiveStepText(int index) {
    if (!g_engine) return "";
    const auto& steps = g_engine->getObjective().steps;
    if (index < 0 || index >= static_cast<int>(steps.size())) return "";
    return steps[index].text.c_str();
}

EMSCRIPTEN_KEEPALIVE
int getObjectiveStepCompleted(int index) {
    if (!g_engine) return 0;
    const auto& steps = g_engine->getObjective().steps;
    if (index < 0 || index >= static_cast<int>(steps.size())) return 0;
    return steps[index].isCompleted ? 1 : 0;
}

EMSCRIPTEN_KEEPALIVE
int getObjectiveStepDiscovered(int index) {
    if (!g_engine) return 0;
    const auto& steps = g_engine->getObjective().steps;
    if (index < 0 || index >= static_cast<int>(steps.size())) return 0;
    return steps[index].isDiscovered ? 1 : 0;
}

EMSCRIPTEN_KEEPALIVE
int hasPendingMessage() {
    if (!g_engine) return 0;
    return g_engine->hasPendingMessage() ? 1 : 0;
}

EMSCRIPTEN_KEEPALIVE
int getPendingMessageId() {
    if (!g_engine || !g_engine->hasPendingMessage()) return -1;
    return g_engine->getPendingMessage().id;
}

EMSCRIPTEN_KEEPALIVE
int getPendingMessageCategory() {
    if (!g_engine || !g_engine->hasPendingMessage()) return 0;
    return static_cast<int>(g_engine->getPendingMessage().category);
}

EMSCRIPTEN_KEEPALIVE
const char* getPendingMessageTitle() {
    if (!g_engine || !g_engine->hasPendingMessage()) return "";
    return g_engine->getPendingMessage().title.c_str();
}

EMSCRIPTEN_KEEPALIVE
const char* getPendingMessageText() {
    if (!g_engine || !g_engine->hasPendingMessage()) return "";
    return g_engine->getPendingMessage().text.c_str();
}

EMSCRIPTEN_KEEPALIVE
const char* getPendingMessageButtonText() {
    if (!g_engine || !g_engine->hasPendingMessage()) return "";
    return g_engine->getPendingMessage().buttonText.c_str();
}

EMSCRIPTEN_KEEPALIVE
void dismissPendingMessage() {
    if (g_engine) g_engine->dismissPendingMessage();
}

// ============================================================================
// Milestone 6 — Switch & Gate WASM State API Functions
// ============================================================================

EMSCRIPTEN_KEEPALIVE
int getSwitchCount() {
    if (!g_engine) return 0;
    return static_cast<int>(g_engine->getSwitches().size());
}

EMSCRIPTEN_KEEPALIVE
int getSwitchX(int index) {
    if (!g_engine) return -1;
    const auto& switches = g_engine->getSwitches();
    if (index < 0 || index >= static_cast<int>(switches.size())) return -1;
    return switches[index].position.x;
}

EMSCRIPTEN_KEEPALIVE
int getSwitchY(int index) {
    if (!g_engine) return -1;
    const auto& switches = g_engine->getSwitches();
    if (index < 0 || index >= static_cast<int>(switches.size())) return -1;
    return switches[index].position.y;
}

EMSCRIPTEN_KEEPALIVE
int getSwitchState(int index) {
    if (!g_engine) return 0;
    const auto& switches = g_engine->getSwitches();
    if (index < 0 || index >= static_cast<int>(switches.size())) return 0;
    return switches[index].isActive ? 1 : 0;
}

EMSCRIPTEN_KEEPALIVE
int getSwitchTargetGateId(int index) {
    if (!g_engine) return -1;
    const auto& switches = g_engine->getSwitches();
    if (index < 0 || index >= static_cast<int>(switches.size())) return -1;
    return switches[index].targetGateId;
}

EMSCRIPTEN_KEEPALIVE
int getGateCount() {
    if (!g_engine) return 0;
    return static_cast<int>(g_engine->getGates().size());
}

EMSCRIPTEN_KEEPALIVE
int getGateX(int index) {
    if (!g_engine) return -1;
    const auto& gates = g_engine->getGates();
    if (index < 0 || index >= static_cast<int>(gates.size())) return -1;
    return gates[index].position.x;
}

EMSCRIPTEN_KEEPALIVE
int getGateY(int index) {
    if (!g_engine) return -1;
    const auto& gates = g_engine->getGates();
    if (index < 0 || index >= static_cast<int>(gates.size())) return -1;
    return gates[index].position.y;
}

EMSCRIPTEN_KEEPALIVE
int getGateState(int index) {
    if (!g_engine) return 0;
    const auto& gates = g_engine->getGates();
    if (index < 0 || index >= static_cast<int>(gates.size())) return 0;
    return gates[index].isOpen ? 1 : 0;
}

EMSCRIPTEN_KEEPALIVE
int getGateId(int index) {
    if (!g_engine) return -1;
    const auto& gates = g_engine->getGates();
    if (index < 0 || index >= static_cast<int>(gates.size())) return -1;
    return gates[index].id;
}

// Pressure Plates
EMSCRIPTEN_KEEPALIVE
int getPressurePlateCount() {
    if (!g_engine) return 0;
    return static_cast<int>(g_engine->getPressurePlates().size());
}

EMSCRIPTEN_KEEPALIVE
int getPressurePlateX(int index) {
    if (!g_engine) return -1;
    const auto& list = g_engine->getPressurePlates();
    if (index < 0 || index >= static_cast<int>(list.size())) return -1;
    return list[index].position.x;
}

EMSCRIPTEN_KEEPALIVE
int getPressurePlateY(int index) {
    if (!g_engine) return -1;
    const auto& list = g_engine->getPressurePlates();
    if (index < 0 || index >= static_cast<int>(list.size())) return -1;
    return list[index].position.y;
}

EMSCRIPTEN_KEEPALIVE
int getPressurePlateState(int index) {
    if (!g_engine) return 0;
    const auto& list = g_engine->getPressurePlates();
    if (index < 0 || index >= static_cast<int>(list.size())) return 0;
    return list[index].isPressed ? 1 : 0;
}

// One-Way Passages
EMSCRIPTEN_KEEPALIVE
int getOneWayCount() {
    if (!g_engine) return 0;
    return static_cast<int>(g_engine->getOneWayPaths().size());
}

EMSCRIPTEN_KEEPALIVE
int getOneWayX(int index) {
    if (!g_engine) return -1;
    const auto& list = g_engine->getOneWayPaths();
    if (index < 0 || index >= static_cast<int>(list.size())) return -1;
    return list[index].position.x;
}

EMSCRIPTEN_KEEPALIVE
int getOneWayY(int index) {
    if (!g_engine) return -1;
    const auto& list = g_engine->getOneWayPaths();
    if (index < 0 || index >= static_cast<int>(list.size())) return -1;
    return list[index].position.y;
}

EMSCRIPTEN_KEEPALIVE
int getOneWayDirection(int index) {
    if (!g_engine) return 0;
    const auto& list = g_engine->getOneWayPaths();
    if (index < 0 || index >= static_cast<int>(list.size())) return 0;
    return static_cast<int>(list[index].allowedDirection);
}

// Moving Walls
EMSCRIPTEN_KEEPALIVE
int getMovingWallCount() {
    if (!g_engine) return 0;
    return static_cast<int>(g_engine->getMovingWalls().size());
}

EMSCRIPTEN_KEEPALIVE
int getMovingWallX(int index) {
    if (!g_engine) return -1;
    const auto& list = g_engine->getMovingWalls();
    if (index < 0 || index >= static_cast<int>(list.size())) return -1;
    return list[index].position.x;
}

EMSCRIPTEN_KEEPALIVE
int getMovingWallY(int index) {
    if (!g_engine) return -1;
    const auto& list = g_engine->getMovingWalls();
    if (index < 0 || index >= static_cast<int>(list.size())) return -1;
    return list[index].position.y;
}

EMSCRIPTEN_KEEPALIVE
int getMovingWallState(int index) {
    if (!g_engine) return 0;
    const auto& list = g_engine->getMovingWalls();
    if (index < 0 || index >= static_cast<int>(list.size())) return 0;
    return list[index].isRetracted ? 1 : 0;
}

// Move Limit Constraints
EMSCRIPTEN_KEEPALIVE
int getMoveLimit() {
    if (!g_engine) return 0;
    return g_engine->getMoveLimit();
}

EMSCRIPTEN_KEEPALIVE
int getMovesRemaining() {
    if (!g_engine) return -1;
    return g_engine->getMovesRemaining();
}

// ============================================================================
// Advanced Puzzle Mechanics WASM Exports (Milestone 9)
// ============================================================================

// 1. State-Change Walls
EMSCRIPTEN_KEEPALIVE
int getStateChangeCount() {
    if (!g_engine) return 0;
    return static_cast<int>(g_engine->getStateChanges().size());
}

EMSCRIPTEN_KEEPALIVE
int getStateChangeX(int index) {
    if (!g_engine) return -1;
    const auto& list = g_engine->getStateChanges();
    if (index < 0 || index >= static_cast<int>(list.size())) return -1;
    return list[index].triggerPosition.x;
}

EMSCRIPTEN_KEEPALIVE
int getStateChangeY(int index) {
    if (!g_engine) return -1;
    const auto& list = g_engine->getStateChanges();
    if (index < 0 || index >= static_cast<int>(list.size())) return -1;
    return list[index].triggerPosition.y;
}

EMSCRIPTEN_KEEPALIVE
int getStateChangeState(int index) {
    if (!g_engine) return 0;
    const auto& list = g_engine->getStateChanges();
    if (index < 0 || index >= static_cast<int>(list.size())) return 0;
    return list[index].currentState;
}

EMSCRIPTEN_KEEPALIVE
int getStateChangeWallCount(int index, int statePhase) {
    if (!g_engine) return 0;
    const auto& list = g_engine->getStateChanges();
    if (index < 0 || index >= static_cast<int>(list.size())) return 0;
    const auto& walls = (statePhase == 0) ? list[index].state0Walls : list[index].state1Walls;
    return static_cast<int>(walls.size());
}

EMSCRIPTEN_KEEPALIVE
int getStateChangeWallX(int index, int statePhase, int wallIdx) {
    if (!g_engine) return -1;
    const auto& list = g_engine->getStateChanges();
    if (index < 0 || index >= static_cast<int>(list.size())) return -1;
    const auto& walls = (statePhase == 0) ? list[index].state0Walls : list[index].state1Walls;
    if (wallIdx < 0 || wallIdx >= static_cast<int>(walls.size())) return -1;
    return walls[wallIdx].x;
}

EMSCRIPTEN_KEEPALIVE
int getStateChangeWallY(int index, int statePhase, int wallIdx) {
    if (!g_engine) return -1;
    const auto& list = g_engine->getStateChanges();
    if (index < 0 || index >= static_cast<int>(list.size())) return -1;
    const auto& walls = (statePhase == 0) ? list[index].state0Walls : list[index].state1Walls;
    if (wallIdx < 0 || wallIdx >= static_cast<int>(walls.size())) return -1;
    return walls[wallIdx].y;
}

// 2. Temporary Paths
EMSCRIPTEN_KEEPALIVE
int getTemporaryPathCount() {
    if (!g_engine) return 0;
    return static_cast<int>(g_engine->getTemporaryPaths().size());
}

EMSCRIPTEN_KEEPALIVE
int getTemporaryPathX(int index) {
    if (!g_engine) return -1;
    const auto& list = g_engine->getTemporaryPaths();
    if (index < 0 || index >= static_cast<int>(list.size())) return -1;
    return list[index].position.x;
}

EMSCRIPTEN_KEEPALIVE
int getTemporaryPathY(int index) {
    if (!g_engine) return -1;
    const auto& list = g_engine->getTemporaryPaths();
    if (index < 0 || index >= static_cast<int>(list.size())) return -1;
    return list[index].position.y;
}

EMSCRIPTEN_KEEPALIVE
int getTemporaryPathTriggerX(int index) {
    if (!g_engine) return -1;
    const auto& list = g_engine->getTemporaryPaths();
    if (index < 0 || index >= static_cast<int>(list.size())) return -1;
    return list[index].triggerPosition.x;
}

EMSCRIPTEN_KEEPALIVE
int getTemporaryPathTriggerY(int index) {
    if (!g_engine) return -1;
    const auto& list = g_engine->getTemporaryPaths();
    if (index < 0 || index >= static_cast<int>(list.size())) return -1;
    return list[index].triggerPosition.y;
}

EMSCRIPTEN_KEEPALIVE
int getTemporaryPathState(int index) {
    if (!g_engine) return 0;
    const auto& list = g_engine->getTemporaryPaths();
    if (index < 0 || index >= static_cast<int>(list.size())) return 0;
    return list[index].isActive ? 1 : 0;
}

EMSCRIPTEN_KEEPALIVE
int getTemporaryPathMovesRemaining(int index) {
    if (!g_engine) return 0;
    const auto& list = g_engine->getTemporaryPaths();
    if (index < 0 || index >= static_cast<int>(list.size())) return 0;
    return list[index].movesRemaining;
}

EMSCRIPTEN_KEEPALIVE
int getTemporaryPathDuration(int index) {
    if (!g_engine) return 0;
    const auto& list = g_engine->getTemporaryPaths();
    if (index < 0 || index >= static_cast<int>(list.size())) return 0;
    return list[index].durationMoves;
}

// 3. Hidden Paths
EMSCRIPTEN_KEEPALIVE
int getHiddenPathCount() {
    if (!g_engine) return 0;
    return static_cast<int>(g_engine->getHiddenPaths().size());
}

EMSCRIPTEN_KEEPALIVE
int getHiddenPathX(int index) {
    if (!g_engine) return -1;
    const auto& list = g_engine->getHiddenPaths();
    if (index < 0 || index >= static_cast<int>(list.size())) return -1;
    return list[index].position.x;
}

EMSCRIPTEN_KEEPALIVE
int getHiddenPathY(int index) {
    if (!g_engine) return -1;
    const auto& list = g_engine->getHiddenPaths();
    if (index < 0 || index >= static_cast<int>(list.size())) return -1;
    return list[index].position.y;
}

EMSCRIPTEN_KEEPALIVE
int getHiddenPathTriggerX(int index) {
    if (!g_engine) return -1;
    const auto& list = g_engine->getHiddenPaths();
    if (index < 0 || index >= static_cast<int>(list.size())) return -1;
    return list[index].triggerPosition.x;
}

EMSCRIPTEN_KEEPALIVE
int getHiddenPathTriggerY(int index) {
    if (!g_engine) return -1;
    const auto& list = g_engine->getHiddenPaths();
    if (index < 0 || index >= static_cast<int>(list.size())) return -1;
    return list[index].triggerPosition.y;
}

EMSCRIPTEN_KEEPALIVE
int getHiddenPathState(int index) {
    if (!g_engine) return 0;
    const auto& list = g_engine->getHiddenPaths();
    if (index < 0 || index >= static_cast<int>(list.size())) return 0;
    return list[index].isRevealed ? 1 : 0;
}

// ============================================================================
// Commitment Zones WASM Exports
// ============================================================================

EMSCRIPTEN_KEEPALIVE
int getCommitmentZoneCount() {
    if (!g_engine) return 0;
    return static_cast<int>(g_engine->getCommitmentZones().size());
}

EMSCRIPTEN_KEEPALIVE
int getCommitmentZoneTriggerX(int index) {
    if (!g_engine) return -1;
    const auto& list = g_engine->getCommitmentZones();
    if (index < 0 || index >= static_cast<int>(list.size())) return -1;
    return list[index].triggerPosition.x;
}

EMSCRIPTEN_KEEPALIVE
int getCommitmentZoneTriggerY(int index) {
    if (!g_engine) return -1;
    const auto& list = g_engine->getCommitmentZones();
    if (index < 0 || index >= static_cast<int>(list.size())) return -1;
    return list[index].triggerPosition.y;
}

EMSCRIPTEN_KEEPALIVE
int getCommitmentZoneCellCount(int index) {
    if (!g_engine) return 0;
    const auto& list = g_engine->getCommitmentZones();
    if (index < 0 || index >= static_cast<int>(list.size())) return 0;
    return static_cast<int>(list[index].affectedCells.size());
}

EMSCRIPTEN_KEEPALIVE
int getCommitmentZoneCellX(int index, int cellIndex) {
    if (!g_engine) return -1;
    const auto& list = g_engine->getCommitmentZones();
    if (index < 0 || index >= static_cast<int>(list.size())) return -1;
    if (cellIndex < 0 || cellIndex >= static_cast<int>(list[index].affectedCells.size())) return -1;
    return list[index].affectedCells[cellIndex].x;
}

EMSCRIPTEN_KEEPALIVE
int getCommitmentZoneCellY(int index, int cellIndex) {
    if (!g_engine) return -1;
    const auto& list = g_engine->getCommitmentZones();
    if (index < 0 || index >= static_cast<int>(list.size())) return -1;
    if (cellIndex < 0 || cellIndex >= static_cast<int>(list[index].affectedCells.size())) return -1;
    return list[index].affectedCells[cellIndex].y;
}

EMSCRIPTEN_KEEPALIVE
int getCommitmentZoneState(int index) {
    if (!g_engine) return 0;
    const auto& list = g_engine->getCommitmentZones();
    if (index < 0 || index >= static_cast<int>(list.size())) return 0;
    return list[index].state;
}

// ============================================================================
// Level 4 Route Segments WASM Exports (dynamic player-route-based collapse)
// ============================================================================

EMSCRIPTEN_KEEPALIVE
int getRouteSegmentCount() {
    if (!g_engine) return 0;
    return static_cast<int>(g_engine->getRouteSegments().size());
}

EMSCRIPTEN_KEEPALIVE
int getRouteSegmentId(int index) {
    if (!g_engine) return -1;
    const auto& segs = g_engine->getRouteSegments();
    if (index < 0 || index >= static_cast<int>(segs.size())) return -1;
    return segs[index].id;
}

EMSCRIPTEN_KEEPALIVE
int getRouteSegmentState(int index) {
    if (!g_engine) return 0;
    const auto& segs = g_engine->getRouteSegments();
    if (index < 0 || index >= static_cast<int>(segs.size())) return 0;
    return segs[index].state;
}

EMSCRIPTEN_KEEPALIVE
int getRouteSegmentCellCount(int index) {
    if (!g_engine) return 0;
    const auto& segs = g_engine->getRouteSegments();
    if (index < 0 || index >= static_cast<int>(segs.size())) return 0;
    return static_cast<int>(segs[index].cells.size());
}

EMSCRIPTEN_KEEPALIVE
int getRouteSegmentCellX(int index, int cellIndex) {
    if (!g_engine) return -1;
    const auto& segs = g_engine->getRouteSegments();
    if (index < 0 || index >= static_cast<int>(segs.size())) return -1;
    const auto& cells = segs[index].cells;
    if (cellIndex < 0 || cellIndex >= static_cast<int>(cells.size())) return -1;
    return cells[cellIndex].x;
}

EMSCRIPTEN_KEEPALIVE
int getRouteSegmentCellY(int index, int cellIndex) {
    if (!g_engine) return -1;
    const auto& segs = g_engine->getRouteSegments();
    if (index < 0 || index >= static_cast<int>(segs.size())) return -1;
    const auto& cells = segs[index].cells;
    if (cellIndex < 0 || cellIndex >= static_cast<int>(cells.size())) return -1;
    return cells[cellIndex].y;
}

EMSCRIPTEN_KEEPALIVE
int isLevelFailed() {
    if (!g_engine) return 0;
    return g_engine->isLevelFailed() ? 1 : 0;
}

// 4. Sequence Locks
EMSCRIPTEN_KEEPALIVE
int getSequenceLockCount() {
    if (!g_engine) return 0;
    return static_cast<int>(g_engine->getSequenceLocks().size());
}

EMSCRIPTEN_KEEPALIVE
int getSequenceLockTargetGateId(int index) {
    if (!g_engine) return -1;
    const auto& list = g_engine->getSequenceLocks();
    if (index < 0 || index >= static_cast<int>(list.size())) return -1;
    return list[index].targetGateId;
}

EMSCRIPTEN_KEEPALIVE
int getSequenceLockStep(int index) {
    if (!g_engine) return 0;
    const auto& list = g_engine->getSequenceLocks();
    if (index < 0 || index >= static_cast<int>(list.size())) return 0;
    return static_cast<int>(list[index].currentStep);
}

EMSCRIPTEN_KEEPALIVE
int getSequenceLockState(int index) {
    if (!g_engine) return 0;
    const auto& list = g_engine->getSequenceLocks();
    if (index < 0 || index >= static_cast<int>(list.size())) return 0;
    return list[index].isUnlocked ? 1 : 0;
}

EMSCRIPTEN_KEEPALIVE
int getSequenceLockRuneCount(int index) {
    if (!g_engine) return 0;
    const auto& list = g_engine->getSequenceLocks();
    if (index < 0 || index >= static_cast<int>(list.size())) return 0;
    return static_cast<int>(list[index].runePositions.size());
}

EMSCRIPTEN_KEEPALIVE
int getSequenceLockRuneX(int index, int runeIdx) {
    if (!g_engine) return -1;
    const auto& list = g_engine->getSequenceLocks();
    if (index < 0 || index >= static_cast<int>(list.size())) return -1;
    if (runeIdx < 0 || runeIdx >= static_cast<int>(list[index].runePositions.size())) return -1;
    return list[index].runePositions[runeIdx].x;
}

EMSCRIPTEN_KEEPALIVE
int getSequenceLockRuneY(int index, int runeIdx) {
    if (!g_engine) return -1;
    const auto& list = g_engine->getSequenceLocks();
    if (index < 0 || index >= static_cast<int>(list.size())) return -1;
    if (runeIdx < 0 || runeIdx >= static_cast<int>(list[index].runePositions.size())) return -1;
    return list[index].runePositions[runeIdx].y;
}

// ---------------------------------------------------------
// DECOY EXITS
// ---------------------------------------------------------
EMSCRIPTEN_KEEPALIVE
int getDecoyCount() {
    if (!g_engine) return 0;
    return static_cast<int>(g_engine->getDecoys().size());
}

EMSCRIPTEN_KEEPALIVE
int getDecoyX(int index) {
    if (!g_engine) return -1;
    const auto& list = g_engine->getDecoys();
    if (index < 0 || index >= static_cast<int>(list.size())) return -1;
    return list[index].position.x;
}

EMSCRIPTEN_KEEPALIVE
int getDecoyY(int index) {
    if (!g_engine) return -1;
    const auto& list = g_engine->getDecoys();
    if (index < 0 || index >= static_cast<int>(list.size())) return -1;
    return list[index].position.y;
}

// ============================================================================
// Milestone 7 — Challenge Mode WASM API Functions
// ============================================================================

EMSCRIPTEN_KEEPALIVE
int startChallenge(int challengeId, int levelId) {
    if (g_engine == nullptr) {
        g_engine = new GameEngine();
    }
    return g_engine->startChallenge(challengeId, levelId) ? 1 : 0;
}

EMSCRIPTEN_KEEPALIVE
void updateChallengeTime(float deltaSeconds) {
    if (!g_engine) return;
    g_engine->updateChallengeTime(deltaSeconds);
}

EMSCRIPTEN_KEEPALIVE
int isChallengeActive() {
    if (!g_engine) return 0;
    return g_engine->isChallengeActive() ? 1 : 0;
}

EMSCRIPTEN_KEEPALIVE
int getChallengeType() {
    if (!g_engine) return 0;
    return static_cast<int>(g_engine->getChallengeState().type);
}

EMSCRIPTEN_KEEPALIVE
float getChallengeTimeLimit() {
    if (!g_engine) return 0.0f;
    return g_engine->getChallengeState().timeLimitSeconds;
}

EMSCRIPTEN_KEEPALIVE
float getChallengeElapsedTime() {
    if (!g_engine) return 0.0f;
    return g_engine->getChallengeState().elapsedTimeSeconds;
}

EMSCRIPTEN_KEEPALIVE
int getChallengeMoveLimit() {
    if (!g_engine) return 0;
    return g_engine->getChallengeState().moveLimit;
}

EMSCRIPTEN_KEEPALIVE
int isChallengeFailed() {
    if (!g_engine) return 0;
    return g_engine->getChallengeState().isFailed ? 1 : 0;
}

EMSCRIPTEN_KEEPALIVE
int isChallengeCompleted() {
    if (!g_engine) return 0;
    return g_engine->getChallengeState().isCompleted ? 1 : 0;
}

EMSCRIPTEN_KEEPALIVE
int getChallengeRank(char* outBuffer, int maxLen) {
    if (!g_engine || !outBuffer || maxLen <= 0) return 0;
    std::string rank = g_engine->getChallengeState().rank;
    if (rank.empty()) rank = "F";
    int copyLen = static_cast<int>(rank.length());
    if (copyLen >= maxLen) copyLen = maxLen - 1;
    for (int i = 0; i < copyLen; i++) {
        outBuffer[i] = rank[i];
    }
    outBuffer[copyLen] = '\0';
    return copyLen;
}

EMSCRIPTEN_KEEPALIVE
int getChallengePhase() {
    if (!g_engine) return 1;
    return g_engine->getChallengeState().currentPhase;
}

// ============================================================================
// Milestone 8 — Create Maze & Custom Level WASM API Functions
// ============================================================================

static LevelDefinition g_customBuildDef;

EMSCRIPTEN_KEEPALIVE
void resetCustomBuildDef() {
    g_customBuildDef = LevelDefinition();
    g_customBuildDef.id = 0;
    g_customBuildDef.name = "Custom Labyrinth";
    g_customBuildDef.difficulty = 1;
    g_customBuildDef.puzzleType = PuzzleType::Basic;
}

EMSCRIPTEN_KEEPALIVE
int loadCustomMaze(const char* asciiData, int width, int height) {
    if (!asciiData) return 0;
    if (g_engine == nullptr) {
        g_engine = new GameEngine();
    }
    g_customBuildDef.mazeData = std::string(asciiData);
    return g_engine->loadCustomLevel(g_customBuildDef) ? 1 : 0;
}

EMSCRIPTEN_KEEPALIVE
void addCustomSwitch(int x, int y, int targetGateId) {
    int id = static_cast<int>(g_customBuildDef.switches.size()) + 1;
    g_customBuildDef.switches.push_back({id, {x, y}, targetGateId, false});
}

EMSCRIPTEN_KEEPALIVE
void addCustomGate(int gateId, int x, int y, int startOpen) {
    g_customBuildDef.gates.push_back({gateId, {x, y}, startOpen != 0});
}

EMSCRIPTEN_KEEPALIVE
void addCustomPressurePlate(int x, int y, int targetGateId) {
    int id = static_cast<int>(g_customBuildDef.pressurePlates.size()) + 1;
    g_customBuildDef.pressurePlates.push_back({id, {x, y}, targetGateId, false, false});
}

EMSCRIPTEN_KEEPALIVE
void addCustomOneWay(int x, int y, int direction) {
    OneWayDirection dir = OneWayDirection::RIGHT;
    if (direction == 0) dir = OneWayDirection::UP;
    else if (direction == 1) dir = OneWayDirection::DOWN;
    else if (direction == 2) dir = OneWayDirection::LEFT;
    else if (direction == 3) dir = OneWayDirection::RIGHT;
    g_customBuildDef.oneWayPaths.push_back({Position{x, y}, dir});
}

EMSCRIPTEN_KEEPALIVE
void addCustomMovingWall(int x, int y, int triggerSwitchId) {
    int id = static_cast<int>(g_customBuildDef.movingWalls.size()) + 1;
    g_customBuildDef.movingWalls.push_back({id, {x, y}, triggerSwitchId, false});
}

EMSCRIPTEN_KEEPALIVE
int validateCustomMaze(const char* asciiData, int width, int height) {
    if (!asciiData) return static_cast<int>(ValidationResultCode::MISSING_START);
    LevelDefinition testDef = g_customBuildDef;
    testDef.mazeData = std::string(asciiData);
    ValidationResult res = PuzzleValidator::validateCustomMaze(testDef);
    return static_cast<int>(res.code);
}

EMSCRIPTEN_KEEPALIVE
int getCustomMazeSolutionMoves(const char* asciiData) {
    if (!asciiData) return 0;
    LevelDefinition testDef = g_customBuildDef;
    testDef.mazeData = std::string(asciiData);
    ValidationResult res = PuzzleValidator::validateCustomMaze(testDef);
    return res.shortestPathMoves;
}

// ============================================================================
// LEVEL 2 (THE SUNKEN SANCTUARY) API
// ============================================================================

EMSCRIPTEN_KEEPALIVE
int interact() {
    if (!g_engine) return 0;
    return g_engine->interact() ? 1 : 0;
}

EMSCRIPTEN_KEEPALIVE
int getSanctuaryState() {
    if (!g_engine) return 0;
    return static_cast<int>(g_engine->getSanctuaryState());
}

EMSCRIPTEN_KEEPALIVE
int getSanctuaryAttempts() {
    if (!g_engine) return 0;
    return g_engine->getSanctuaryAttempts();
}

EMSCRIPTEN_KEEPALIVE
int isMistakeStateActive() {
    if (!g_engine) return 0;
    return g_engine->isMistakeStateActive() ? 1 : 0;
}

EMSCRIPTEN_KEEPALIVE
void resetSanctuaryAttempt() {
    if (g_engine) {
        g_engine->resetSanctuaryAttempt();
    }
}

// ============================================================================
// LEVEL 6+ (HUNTERS & TREASURE) API
// ============================================================================

EMSCRIPTEN_KEEPALIVE
void updateHunters(float deltaSeconds) {
    if (g_engine) {
        g_engine->updateHunters(deltaSeconds);
    }
}

EMSCRIPTEN_KEEPALIVE
int getHunterCount() {
    if (!g_engine) return 0;
    return g_engine->getHunterEngine().getHunterCount();
}

EMSCRIPTEN_KEEPALIVE
float getHunterX(int index) {
    if (!g_engine) return 0.0f;
    return g_engine->getHunterEngine().getHunterX(index);
}

EMSCRIPTEN_KEEPALIVE
float getHunterY(int index) {
    if (!g_engine) return 0.0f;
    return g_engine->getHunterEngine().getHunterY(index);
}

EMSCRIPTEN_KEEPALIVE
int getHunterState(int index) {
    if (!g_engine) return 0;
    return static_cast<int>(g_engine->getHunterEngine().getHunterState(index));
}

EMSCRIPTEN_KEEPALIVE
int getHunterRole(int index) {
    if (!g_engine) return 0;
    return static_cast<int>(g_engine->getHunterEngine().getHunterRole(index));
}

EMSCRIPTEN_KEEPALIVE
float getHunterFacingAngle(int index) {
    if (!g_engine) return 0.0f;
    return g_engine->getHunterEngine().getHunterFacingAngle(index);
}

EMSCRIPTEN_KEEPALIVE
float getHunterAlertProgress(int index) {
    if (!g_engine) return 0.0f;
    return g_engine->getHunterEngine().getHunterAlertProgress(index);
}

EMSCRIPTEN_KEEPALIVE
int hasTreasure() {
    if (!g_engine) return 0;
    return g_engine->getHunterEngine().hasTreasure() ? 1 : 0;
}

EMSCRIPTEN_KEEPALIVE
int getTreasureX() {
    if (!g_engine) return -1;
    return g_engine->getHunterEngine().getTreasurePos().x;
}

EMSCRIPTEN_KEEPALIVE
int getTreasureY() {
    if (!g_engine) return -1;
    return g_engine->getHunterEngine().getTreasurePos().y;
}

EMSCRIPTEN_KEEPALIVE
int getTreasureState() {
    if (!g_engine) return 0;
    return static_cast<int>(g_engine->getHunterEngine().getTreasureState());
}

EMSCRIPTEN_KEEPALIVE
int stealTreasure() {
    if (!g_engine) return 0;
    return g_engine->interact() ? 1 : 0;
}

EMSCRIPTEN_KEEPALIVE
int isEscapePhase() {
    if (!g_engine) return 0;
    return g_engine->getHunterEngine().isEscapePhase() ? 1 : 0;
}

EMSCRIPTEN_KEEPALIVE
int isPlayerCaught() {
    if (!g_engine) return 0;
    return g_engine->getHunterEngine().isPlayerCaught() ? 1 : 0;
}

// ============================================================================
// LEVEL 9/10 DUAL WORLD WASM EXPORTS
// ============================================================================

EMSCRIPTEN_KEEPALIVE
int isDualWorldActive() {
    if (!g_engine) return 0;
    return g_engine->isDualWorldActive() ? 1 : 0;
}

EMSCRIPTEN_KEEPALIVE
int getActiveWorld() {
    if (!g_engine) return 0;
    return g_engine->getActiveWorld();
}

EMSCRIPTEN_KEEPALIVE
int toggleWorld() {
    if (!g_engine) return 0;
    return g_engine->toggleWorld() ? 1 : 0;
}

}


