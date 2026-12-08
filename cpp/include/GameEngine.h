#ifndef SMARTMAZE_GAMEENGINE_H
#define SMARTMAZE_GAMEENGINE_H

#include "Maze.h"
#include "Player.h"
#include "LevelManager.h"
#include "HunterEngine.h"

/**
 * Direction Enum — Cardinal Movement Input
 */
enum class Direction {
    UP,
    DOWN,
    LEFT,
    RIGHT
};

/**
 * GameState Enum — Current Game Execution Status
 */
enum class GameState {
    PLAYING,
    WON
};

/**
 * SanctuaryState Enum — Level 2 progression state machine
 */
enum class SanctuaryState {
    INITIAL,
    WHEEL_ACTIVATED,
    PEDESTAL_ACTIVATED,
    FINAL_SEAL_UNLOCKED,
    COMPLETED
};

/**
 * GameEngine — SmartMaze Primary Game Orchestrator
 * Coordinates Maze, Player, Wall Collision, Win Detection, and Level Loading logic.
 */
class GameEngine {
private:
    Maze maze;
    Player player;
    GameState state;
    int currentLevelId;
    LevelManager levelManager;

    // Runtime Puzzle State Vectors
    std::vector<RuntimeSwitchState> runtimeSwitches;
    std::vector<RuntimeGateState> runtimeGates;
    std::vector<RuntimePressurePlateState> runtimePressurePlates;
    std::vector<RuntimeOneWayState> runtimeOneWayPaths;
    std::vector<RuntimeMovingWallState> runtimeMovingWalls;
    std::vector<RuntimeSequenceLockState> runtimeSequenceLocks;
    std::vector<RuntimeStateChangeState> runtimeStateChanges;
    std::vector<RuntimeTemporaryPathState> runtimeTemporaryPaths;
    std::vector<RuntimeHiddenPathState> runtimeHiddenPaths;
    std::vector<RuntimeDecoyState> runtimeDecoys;
    std::vector<RuntimeCommitmentZoneState> runtimeCommitmentZones;
    std::vector<RuntimeMirrorZoneState> runtimeMirrorZones;
    bool firstMirrorMessageSent = false;

    // --- Level 6+ Hunter & Treasure Engine ---
    HunterEngine hunterEngine;

    // --- Level 4 Route Tracking ---
    std::vector<RouteSegment> routeSegments;  // history of route segments
    std::vector<Position> currentRouteSegment; // cells in the current segment being walked
    int nextRouteSegmentId = 1;
    bool routeTrackingEnabled = false;         // only active on Level 4
    bool firstCollapseMessageSent = false;
    bool isLevelFailedFlag = false;

    // Route tracking helpers
    int countWalkableNeighbors(int x, int y) const;
    bool isJunction(int x, int y) const;
    bool isCellCollapsed(int x, int y) const;
    void commitCurrentRouteSegment();          // seal old segment, start new one
    bool checkLevel4Solvability();
    bool canMoveFromTo(int fromX, int fromY, int toX, int toY, Direction dir) const;

    int moveLimit;
    // Challenge Mode State
    ChallengeState challengeState;
    std::vector<bool> visibilityMask;
    std::vector<bool> discoveredMap;
    int visibilityRadius = 7;

    // Objective & Narrative State
    ObjectiveDefinition runtimeObjective;
    std::vector<ContextualMessageDefinition> levelMessages;
    std::vector<bool> triggeredMessages;
    bool hasActiveMessage = false;
    ContextualMessageDefinition activeMessage;

    // Level 2 (Sunken Sanctuary) Specific State
    SanctuaryState sanctuaryState = SanctuaryState::INITIAL;
    int sanctuaryAttempts = 3;
    bool mistakeStateActive = false;
    int mistakeRespawnX = 0;
    int mistakeRespawnY = 0;
    
    void initChallengeState(int challengeId, int levelId);

public:
    GameEngine();
    GameEngine(const Maze& mazeMap);

    void loadMaze(const Maze& mazeMap);
    bool loadLevel(int levelId);
    bool loadCustomLevel(const LevelDefinition& customDef);
    bool loadCustomMaze(const std::string& asciiData, int width = 0, int height = 0);

    // Milestone 7 — Challenge Engine Management
    bool startChallenge(int challengeId, int levelId);
    void updateChallengeTime(float deltaSeconds);
    const ChallengeState& getChallengeState() const;
    bool isChallengeActive() const;
    std::string calculateChallengeRank() const;

    void updateVisibilityMask();
    void resetVisibility();
    bool isCellVisible(int x, int y) const;
    bool isCellDiscovered(int x, int y) const;

    bool movePlayer(Direction dir);
    bool interact(); // Trigger interaction with nearby mechanisms
    
    const Maze& getMaze() const;
    const Player& getPlayer() const;
    GameState getGameState() const;
    bool isWon() const;
    int getCurrentLevelId() const;
    LevelManager& getLevelManager();
    const LevelManager& getLevelManager() const;

    // Objective & Narrative System Accessors
    const ObjectiveDefinition& getObjective() const;
    bool hasPendingMessage() const;
    const ContextualMessageDefinition& getPendingMessage() const;
    void dismissPendingMessage();
    void triggerMessageById(int messageId);
    void triggerMessage(MessageCategory category, const std::string& title, const std::string& text, const std::string& buttonText = "[UNDERSTOOD]");

    // Puzzle Mechanics Accessors & Queries
    const std::vector<RuntimeSwitchState>& getSwitches() const;
    const std::vector<RuntimeGateState>& getGates() const;
    const std::vector<RuntimePressurePlateState>& getPressurePlates() const;
    const std::vector<RuntimeOneWayState>& getOneWayPaths() const;
    const std::vector<RuntimeMovingWallState>& getMovingWalls() const;
    const std::vector<RuntimeSequenceLockState>& getSequenceLocks() const;
    const std::vector<RuntimeStateChangeState>& getStateChanges() const;
    const std::vector<RuntimeTemporaryPathState>& getTemporaryPaths() const;
    const std::vector<RuntimeHiddenPathState>& getHiddenPaths() const;
    const std::vector<RuntimeDecoyState>& getDecoys() const;
    const std::vector<RuntimeCommitmentZoneState>& getCommitmentZones() const;

    // Level 5 Mirror Maze API
    MirrorZoneType getActiveMirrorZoneType() const;
    MirrorZoneType getMirrorZoneTypeAt(int x, int y) const;
    int getActiveMirrorZoneId() const;
    int getMirrorZoneCount() const;
    const std::vector<RuntimeMirrorZoneState>& getMirrorZones() const;
    Direction transformDirectionForMirror(Direction inputDir, MirrorZoneType mirrorType) const;

    // --- Level 4 Route Segments (runtime collapsed segments) ---
    const std::vector<RouteSegment>& getRouteSegments() const;
    
    int getMoveLimit() const;
    int getMovesRemaining() const;

    // Specific Collision & State Inspectors
    bool isGateClosedAt(int x, int y) const;
    bool isGateOpenAt(int x, int y) const;
    bool isSwitchActiveAt(int x, int y) const;
    bool isPressurePlatePressedAt(int x, int y) const;
    bool isMovingWallSolidAt(int x, int y) const;
    bool isStateWallSolidAt(int x, int y) const;
    bool isCommitmentWallSolidAt(int x, int y) const;
    bool isHiddenPathRevealedAt(int x, int y) const;
    bool validatePuzzleReferences() const;

    // Level 2 (Sunken Sanctuary) API
    SanctuaryState getSanctuaryState() const;
    int getSanctuaryAttempts() const;
    bool isMistakeStateActive() const;
    void triggerMistake();
    void resetSanctuaryAttempt();

    // Level 6+ Hunter Simulation API
    void updateHunters(float deltaSeconds);
    HunterEngine& getHunterEngine();
    const HunterEngine& getHunterEngine() const;

    // Level 9/10 Dual World API
    bool isDualWorldActive() const;
    int getActiveWorld() const;
    bool toggleWorld();

    bool isLevelFailed() const;

    void reset();
private:
    // Dual World State
    bool dualWorldEnabled = false;
    int activeWorld = 0; // 0 = World A, 1 = World B
    Maze mazeA;
    Maze mazeB;
};

#endif // SMARTMAZE_GAMEENGINE_H
