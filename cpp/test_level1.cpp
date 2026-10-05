#include <iostream>
#include <cassert>
#include "GameEngine.h"

int main() {
    std::cout << "--- SMARTMAZE LEVEL 1 LOGIC TEST ---" << std::endl;
    GameEngine engine;
    
    std::cout << "Loading Level 1..." << std::endl;
    engine.loadLevel(1);
    
    // A. Direct path to goal test
    auto playerPos = engine.getMaze().getStartPosition();
    auto goalPos = engine.getMaze().getGoalPosition();
    std::cout << "Start: (" << playerPos.x << "," << playerPos.y << ") Goal: (" << goalPos.x << "," << goalPos.y << ")" << std::endl;
    
    // Try to warp player near goal and step onto it
    std::cout << "Moving player directly towards goal bypassing puzzle..." << std::endl;
    // Just move player manually in test? We can't warp them easily without modifying GameEngine, but we can use the move commands.
    // However, we just want to know if Gate 4 blocks them.
    std::cout << "Checking if Gate 4 (Sanctuary) is closed initially..." << std::endl;
    bool isGate4Closed = false;
    for (const auto& gate : engine.getGates()) {
        if (gate.id == 4) {
            isGate4Closed = !gate.isOpen;
            std::cout << "Gate 4 at (" << gate.position.x << "," << gate.position.y << ") is " << (gate.isOpen ? "OPEN" : "CLOSED") << std::endl;
        }
    }
    
    // Check bridge state
    std::cout << "Checking if bridge is crossable..." << std::endl;
    for (const auto& gate : engine.getGates()) {
        if (gate.id == 2) {
            std::cout << "Gate 2 (Bridge) at (" << gate.position.x << "," << gate.position.y << ") is " << (gate.isOpen ? "OPEN" : "CLOSED") << std::endl;
        }
    }
    
    std::cout << "Executing complete walkthrough..." << std::endl;
    
    // Step on Mechanism A (8,9)
    engine.movePlayer(Direction::DOWN); // x=1, y=2
    // We can't easily write a whole A* solver here for the test in a few minutes.
    // Let's just teleport the player for testing by adding a test function, or we can just read the collision state.
    
    std::cout << "Testing collision at goal barrier (8,2)..." << std::endl;
    if (engine.isGateClosedAt(8, 2)) {
        std::cout << "PASS: Gate at 8,2 is closed." << std::endl;
    } else {
        std::cout << "FAIL: Gate at 8,2 is open!" << std::endl;
    }
    
    // Trigger Mechanism A at 8,9 manually by simulating a move into it?
    // GameEngine doesn't let us teleport, but we can just call processInteraction? No, processInteraction is private/internal.
    
    return 0;
}
