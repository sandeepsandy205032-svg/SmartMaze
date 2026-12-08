#ifndef SMARTMAZE_LEVELDEFINITION_H
#define SMARTMAZE_LEVELDEFINITION_H

#include <string>
#include <vector>
#include "PuzzleObjects.h"
#include "HunterEngine.h"

/**
 * PuzzleType — Functional Mechanics Classification
 */
enum class PuzzleType {
    Basic,
    Shifting,
    OneWay,
    Gate,
    Switch,
    Reversible,
    MultiState,
    Decoy,
    Memory,
    Constraint,
    Mastery,
    Commitment,
    Hunters
};

/**
 * MessageCategory — Classification for contextual narrative & gameplay messages
 */
enum class MessageCategory {
    OBJECTIVE = 0,
    DISCOVERY = 1,
    INTERACTION = 2,
    OBSTACLE = 3,
    FAILURE = 4,
    LEARNING = 5,
    WORLD_CHANGE = 6,
    NEW_OBJECTIVE = 7,
    COMPLETION = 8
};

/**
 * ContextualMessageDefinition — Narrative / Guidance Message Trigger
 */
struct ContextualMessageDefinition {
    int id;
    MessageCategory category;
    std::string title;
    std::string text;
    std::string buttonText;
    int triggerX = -1;
    int triggerY = -1;
    std::string triggerType; // "ENTER", "PROXIMITY", "INTERACT", "FAILURE", "WORLD_CHANGE", "DISCOVERY"
};

/**
 * ObjectiveStep — Step progression item within a level objective
 */
struct ObjectiveStep {
    int id;
    std::string text;
    bool isCompleted = false;
    bool isDiscovered = false;
};

/**
 * ObjectiveDefinition — Main Level Objective Model
 */
struct ObjectiveDefinition {
    std::string mainTitle;
    std::string mainDescription;
    std::vector<ObjectiveStep> steps;
};

/**
 * LevelDefinition — Static Level Configuration Model
 * 
 * Stores fixed level metadata, ASCII maze data, static puzzle object definitions,
 * and authoritative objective & contextual message definitions.
 */
struct LevelDefinition {
    int id;                                       // Level ID (1 - 20)
    std::string name;                             // Level Title
    int difficulty;                               // Difficulty rating (1 - 5)
    std::string mazeData;                         // Fixed ASCII maze string grid
    PuzzleType puzzleType;                        // Puzzle classification
    std::vector<SwitchDefinition> switches;       // Static switch definitions
    std::vector<GateDefinition> gates;             // Static gate definitions
    std::vector<PressurePlateDefinition> pressurePlates; // Pressure plates
    std::vector<OneWayDefinition> oneWayPaths;    // One-way directional passages
    std::vector<MovingWallDefinition> movingWalls; // Retracting/extending walls
    std::vector<SequenceLockDefinition> sequenceLocks; // Multi-rune sequence locks
    std::vector<StateChangeDefinition> stateChanges;  // Phase/state shifts
    std::vector<TemporaryPathDefinition> temporaryPaths; // Timed/step-limited paths
    std::vector<HiddenPathDefinition> hiddenPaths; // Secret revealed paths
    std::vector<DecoyDefinition> decoyGoals;      // False/decoy exits
    std::vector<CommitmentZoneDefinition> commitmentZones; // Irreversible route closures
    std::vector<MirrorZoneDefinition> mirrorZones; // Level 5 deterministic mirror zones
    int moveLimit = 0;                            // Optional step limit (0 = unlimited)
    int defaultChallengeId = 0;                   // Default challenge for this level (0 = none)
    ObjectiveDefinition objective;                // Authoritative level objective
    std::vector<ContextualMessageDefinition> messages; // Narrative / contextual messages
    bool hasTreasure = false;                     // Authoritative Level 6+ treasure flag
    Position treasurePosition = {-1, -1};         // Coordinate of the ancient treasure
    std::vector<HunterDefinition> hunters;        // Hunter squad definitions
    bool hasDualWorld = false;                    // Level 9/10 Dual World flag
    std::string worldBData = "";                  // World B ASCII maze grid string
};

/**
 * ChallengeType — Milestone 7 Challenge Mode Classification
 */
enum class ChallengeType {
    None = 0,
    TimeTrial = 1,
    MinimalMoves = 2,
    BlindMaze = 3,
    NoMap = 4,
    PerfectRun = 5,
    UnknownRule = 6,
    ShiftingGoal = 7
};

/**
 * ChallengeDefinition — Static Challenge Metadata Model
 */
struct ChallengeDefinition {
    int id;                                       // Challenge ID (1 - 6)
    std::string name;                             // Challenge Title
    std::string tagline;                          // Challenge Tagline / Motto
    std::string description;                      // Objective Description
    ChallengeType type;                           // Challenge Type
    float timeLimitSeconds = 0.0f;               // Optional time limit (0 = unlimited)
    int moveLimit = 0;                            // Optional move limit (0 = unlimited)
    std::vector<int> eligibleLevelIds;            // Eligible fixed level IDs
};

/**
 * ChallengeState — Authoritative C++ Runtime Challenge Tracking
 */
struct ChallengeState {
    int challengeId = 0;
    ChallengeType type = ChallengeType::None;
    int levelId = 0;
    float timeLimitSeconds = 0.0f;
    float elapsedTimeSeconds = 0.0f;
    int moveLimit = 0;
    int movesTaken = 0;
    int invalidMoveAttempts = 0;
    int lastMoveDir = -1;
    bool isFailed = false;
    bool isCompleted = false;
    std::string rank = "";
    int currentPhase = 1;
    int goal2X = -1;
    int goal2Y = -1;
};

/**
 * Convert PuzzleType enum to human-readable string representation.
 */
inline std::string getPuzzleTypeName(PuzzleType type) {
    switch (type) {
        case PuzzleType::Basic: return "Basic Pathfinding";
        case PuzzleType::Shifting: return "Shifting Passages";
        case PuzzleType::OneWay: return "One-Way Passages";
        case PuzzleType::Gate: return "Sealed Gates";
        case PuzzleType::Switch: return "Ancient Switches";
        case PuzzleType::Reversible: return "Reversible Runes";
        case PuzzleType::MultiState: return "Multi-State Mechanisms";
        case PuzzleType::Decoy: return "Decoy Routes";
        case PuzzleType::Memory: return "Memory Sequences";
        case PuzzleType::Constraint: return "Move Constraints";
        case PuzzleType::Mastery: return "Mastery Labyrinth";
        case PuzzleType::Hunters: return "Hunters & Treasure";
        default: return "Labyrinth Mechanics";
    }
}

#endif // SMARTMAZE_LEVELDEFINITION_H
