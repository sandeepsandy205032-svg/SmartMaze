#ifndef SMARTMAZE_HUNTERENGINE_H
#define SMARTMAZE_HUNTERENGINE_H

#include "Maze.h"
#include <vector>
#include <string>
#include <cmath>

/**
 * HunterRole — Distinct behavioral and tactical archetypes
 */
enum class HunterRole {
    OUTER_PATROL = 0,
    INNER_PATROL = 1,
    TREASURE_GUARD = 2,
    ROAMING = 3
};

/**
 * HunterState — Authoritative C++ Finite State Machine
 */
enum class HunterState {
    PATROL = 0,
    ALERT = 1,
    CHASE = 2,
    SEARCH = 3,
    RETURN_TO_PATROL = 4
};

/**
 * TreasureState — Authoritative C++ Treasure Status
 */
enum class TreasureState {
    AVAILABLE = 0,
    STOLEN = 1
};

/**
 * HunterDefinition — Static level configuration for a hunter
 */
struct HunterDefinition {
    int id;
    HunterRole role;
    Position startPosition;
    std::vector<Position> patrolRoute;
    float moveSpeed = 2.0f; // tiles/sec
};

/**
 * SoundEvent — Transient acoustic disturbance investigated by nearby hunters
 */
struct SoundEvent {
    Position position;
    float radius;
    float intensity;
    float lifetime; // in seconds
};

/**
 * RuntimeHunter — Active simulation state for a hunter
 */
struct RuntimeHunter {
    int id;
    HunterRole role;
    float x;
    float y;
    int gridX;
    int gridY;
    float facingAngle; // in radians (0 = East/Right, PI/2 = South/Down, etc.)
    HunterState state;

    // Patrol sequence
    std::vector<Position> patrolRoute;
    size_t currentPatrolIndex;

    // Active pathfinding trajectory (ordered cell sequence)
    std::vector<Position> path;
    size_t pathIndex;

    // Dynamic targets
    Position targetPos;
    Position lastKnownPlayerPos;
    Position soundInvestigatePos;
    bool hasSoundTarget;

    // State timers & progression
    float stateTimer;
    float alertProgress;
    float moveSpeed;

    // Saved baseline for clean restart
    Position initialPos;
    float initialSpeed;
};

/**
 * HunterEngine — Authoritative C++ Hunter Simulation System
 * Owns hunter movement, vision cone raycasting, alert FSM, chase pathfinding,
 * sound propagation, treasure theft, and catch resolution.
 */
class HunterEngine {
private:
    std::vector<RuntimeHunter> hunters;
    std::vector<SoundEvent> soundEvents;

    bool hasTreasureFlag = false;
    Position treasurePos = {-1, -1};
    TreasureState treasureState = TreasureState::AVAILABLE;
    bool escapePhaseFlag = false;
    bool playerCaughtFlag = false;

    // Configuration constants
    static constexpr float VISION_MAX_RANGE = 8.0f;
    static constexpr float VISION_FOV_RADIANS = 1.48f; // ~85 degrees
    static constexpr float CLOSE_AWARENESS_DIST = 1.15f; // close proximity detection
    static constexpr float CATCH_RADIUS = 0.75f;
    static constexpr float ALERT_DURATION = 0.55f;
    static constexpr float SEARCH_DURATION = 3.2f;

    // Helper algorithms
    bool hasLineOfSight(const Maze& maze, float hx, float hy, int px, int py) const;
    bool checkVision(const RuntimeHunter& hunter, const Position& playerPos, const Maze& maze) const;
    void planPathTo(RuntimeHunter& hunter, const Position& target, const Maze& maze);
    Position findNearestPatrolWaypoint(const RuntimeHunter& hunter, const Maze& maze) const;

public:
    HunterEngine() = default;

    void initialize(const std::vector<HunterDefinition>& hunterDefs, bool hasTreasure, const Position& treasurePosition);
    void reset();

    void update(float deltaSeconds, const Position& playerPos, const Maze& maze);

    // Sound disturbance triggers
    void addSoundEvent(const Position& pos, float radius, float intensity = 1.0f, float lifetime = 1.8f);
    void onPlayerMove(const Position& newPos);

    // Treasure actions
    bool stealTreasure(const Position& playerPos);
    bool canStealTreasure(const Position& playerPos) const;

    // Accessors
    bool hasTreasure() const { return hasTreasureFlag; }
    Position getTreasurePos() const { return treasurePos; }
    TreasureState getTreasureState() const { return treasureState; }
    bool isTreasureStolen() const { return treasureState == TreasureState::STOLEN; }
    bool isEscapePhase() const { return escapePhaseFlag; }
    bool isPlayerCaught() const { return playerCaughtFlag; }
    void clearPlayerCaught() { playerCaughtFlag = false; }

    int getHunterCount() const { return static_cast<int>(hunters.size()); }
    const std::vector<RuntimeHunter>& getHunters() const { return hunters; }
    const RuntimeHunter* getHunter(int index) const;

    float getHunterX(int index) const;
    float getHunterY(int index) const;
    HunterState getHunterState(int index) const;
    HunterRole getHunterRole(int index) const;
    float getHunterFacingAngle(int index) const;
    float getHunterAlertProgress(int index) const;
};

#endif // SMARTMAZE_HUNTERENGINE_H
