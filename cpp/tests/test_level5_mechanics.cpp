#include "../include/GameEngine.h"
#include "../include/PathFinder.h"
#include <iostream>
#include <cassert>

int main() {
    std::cout << "=== SMARTMAZE LEVEL 5 FULL MIRROR EXTREME MAZE C++ TEST ===" << std::endl;

    GameEngine engine;
    bool loaded = engine.loadLevel(5);
    assert(loaded && "Level 5 failed to load");

    std::cout << "✓ Level 5 loaded successfully" << std::endl;
    std::cout << "Level ID: " << engine.getCurrentLevelId() << std::endl;
    std::cout << "Maze size: " << engine.getMaze().getWidth() << "x" << engine.getMaze().getHeight() << std::endl;

    assert(engine.getMaze().getWidth() == 39);
    assert(engine.getMaze().getHeight() == 39);

    int startX = engine.getPlayer().getX();
    int startY = engine.getPlayer().getY();
    std::cout << "Start Pos: (" << startX << ", " << startY << ")" << std::endl;

    Position goal = engine.getMaze().getGoalPosition();
    std::cout << "Goal Pos: (" << goal.x << ", " << goal.y << ")" << std::endl;

    // TEST 1: Full Mirror active at Start
    MirrorZoneType typeAtStart = engine.getActiveMirrorZoneType();
    std::cout << "Mirror Zone at Start: " << static_cast<int>(typeAtStart) << " (Expected: 1 = FULL)" << std::endl;
    assert(typeAtStart == MirrorZoneType::FULL);

    // TEST 2: Movement inversion verification
    // At Start (19, 33), pressing S (DOWN requested) -> Inverts to UP -> moves to (19, 32)
    bool movedS = engine.movePlayer(Direction::DOWN);
    assert(movedS && "S should move UP into (19, 32)");
    std::cout << "Player pos after pressing S (DOWN): (" << engine.getPlayer().getX() << ", " << engine.getPlayer().getY() << ")" << std::endl;
    assert(engine.getPlayer().getX() == 19 && engine.getPlayer().getY() == 32);

    // Pressing W (UP requested) at (19, 32) -> Inverts to DOWN -> moves back to (19, 33)
    bool movedW = engine.movePlayer(Direction::UP);
    assert(movedW && "W should move DOWN into (19, 33)");
    std::cout << "Player pos after pressing W (UP): (" << engine.getPlayer().getX() << ", " << engine.getPlayer().getY() << ")" << std::endl;
    assert(engine.getPlayer().getX() == 19 && engine.getPlayer().getY() == 33);

    // Move to (19, 32) again
    engine.movePlayer(Direction::DOWN); // at (19, 32)

    // TEST 3: Reachability check from current position to Goal via BFS pathfinder
    Position currentPos = { engine.getPlayer().getX(), engine.getPlayer().getY() };
    std::vector<Position> path;
    bool reachable = PathFinder::findPath(engine.getMaze(), currentPos, goal, path);
    std::cout << "BFS path length from (" << currentPos.x << ", " << currentPos.y << ") to Goal: " << path.size() << " moves (Reachable: " << (reachable ? "YES" : "NO") << ")" << std::endl;
    assert(reachable && !path.empty() && "Goal must be reachable from Start");

    // TEST 4: Level Restart
    engine.loadLevel(5);
    assert(engine.getPlayer().getX() == startX && engine.getPlayer().getY() == startY);
    assert(engine.getActiveMirrorZoneType() == MirrorZoneType::FULL);
    assert(engine.getPlayer().getMoveCount() == 0);
    assert(!engine.isWon());
    std::cout << "✓ Level 5 restart resets player pos, move count, and retains Full Mirror mode" << std::endl;

    std::cout << "\nALL LEVEL 5 C++ VERIFICATION TESTS PASSED SUCCESSFULLY!" << std::endl;
    return 0;
}
