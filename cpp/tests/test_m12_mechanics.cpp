#include <iostream>
#include <vector>
#include <cassert>
#include "../include/GameEngine.h"
#include "../include/LevelDefinition.h"
#include "../include/PuzzleObjects.h"

void runTests() {
    std::cout << "--- RUNNING M12.2 MECHANIC ENGINE TESTS ---\n";

    // A. Sequence Lock Test
    {
        std::cout << "Test A: Sequence Lock Reset..." << std::endl;
        LevelDefinition def;
        def.mazeData = 
            "#####\n"
            "#S  #\n"
            "#   #\n"
            "#  G#\n"
            "#####";
        def.sequenceLocks.push_back({1, {{1,1}, {2,2}, {3,3}}, 99}); // Runes at (1,1), (2,2), (3,3)
        
        GameEngine engine;
        engine.loadCustomLevel(def);
        
        // Correct step 1
        engine.movePlayer(Direction::DOWN); // to (1,2)
        engine.movePlayer(Direction::UP);   // to (1,1)
        assert(engine.getSequenceLocks()[0].currentStep == 1);
        
        // Correct step 2
        engine.movePlayer(Direction::RIGHT); // to (2,1)
        engine.movePlayer(Direction::DOWN);  // to (2,2)
        assert(engine.getSequenceLocks()[0].currentStep == 2);
        
        // Wrong step (step on 1,1 again)
        engine.movePlayer(Direction::LEFT); // to (1,2)
        engine.movePlayer(Direction::UP);   // to (1,1)
        assert(engine.getSequenceLocks()[0].currentStep == 0); // RESET EXPECTED!
        
        // Correct full sequence
        // currently at (1,1) -> step is 0 (because we just reset). We need to trigger it again!
        engine.movePlayer(Direction::DOWN); // (1,2)
        engine.movePlayer(Direction::UP); // (1,1) -> step 1
        assert(engine.getSequenceLocks()[0].currentStep == 1); 
        
        engine.movePlayer(Direction::DOWN); // (1,2)
        engine.movePlayer(Direction::RIGHT); // (2,2) -> step 2
        assert(engine.getSequenceLocks()[0].currentStep == 2);
        
        engine.movePlayer(Direction::RIGHT); // (3,2)
        engine.movePlayer(Direction::DOWN); // (3,3) -> step 3 / unlock
        assert(engine.getSequenceLocks()[0].isUnlocked == true);
        
        std::cout << "Test A Passed." << std::endl;
    }

    // B. Multiple Pressure Plates
    {
        std::cout << "Test B: Multiple Pressure Plates..." << std::endl;
        LevelDefinition def;
        def.mazeData = 
            "#####\n"
            "#S  #\n"
            "#   #\n"
            "#  G#\n"
            "#####";
        def.gates.push_back({1, {1,3}, false});
        def.pressurePlates.push_back({1, {2,1}, 1, false, false});
        def.pressurePlates.push_back({2, {3,1}, 1, false, false});
        
        GameEngine engine;
        engine.loadCustomLevel(def);
        
        // Plate A
        engine.movePlayer(Direction::RIGHT); // to (2,1)
        assert(engine.getPressurePlates()[0].isPressed == true);
        assert(engine.getGates()[0].isOpen == true);
        
        // Plate B
        engine.movePlayer(Direction::RIGHT); // to (3,1)
        assert(engine.getPressurePlates()[0].isPressed == false);
        assert(engine.getPressurePlates()[1].isPressed == true);
        assert(engine.getGates()[0].isOpen == true); // Should remain open
        
        // Step off Plate B
        engine.movePlayer(Direction::DOWN); // to (3,2)
        assert(engine.getPressurePlates()[1].isPressed == false);
        assert(engine.getGates()[0].isOpen == false); // Should close
        
        std::cout << "Test B Passed." << std::endl;
    }

    // C. Decoy Exit
    {
        std::cout << "Test C: Decoy Exit..." << std::endl;
        LevelDefinition def;
        def.mazeData = 
            "#####\n"
            "#S  #\n"
            "#   #\n"
            "#  G#\n"
            "#####";
        def.decoyGoals.push_back({1, {1,2}});
        
        GameEngine engine;
        engine.loadCustomLevel(def);
        
        engine.movePlayer(Direction::DOWN); // to (1,2) -> On decoy
        assert(engine.getPlayer().getPosition().x == 1);
        assert(engine.getPlayer().getPosition().y == 2);
        assert(engine.isWon() == false); // Must NOT win!
        
        engine.movePlayer(Direction::DOWN); // (1,3)
        engine.movePlayer(Direction::RIGHT); // (2,3)
        engine.movePlayer(Direction::RIGHT); // (3,3) -> On G
        assert(engine.isWon() == true); // Must win
        
        std::cout << "Test C Passed." << std::endl;
    }

    // D. Temporary Path
    {
        std::cout << "Test D: Temporary Path (engine state)..." << std::endl;
        LevelDefinition def;
        def.mazeData = 
            "#####\n"
            "#S  #\n"
            "#   #\n"
            "#  G#\n"
            "#####";
        def.temporaryPaths.push_back({1, {3,1}, {1,2}, 2, false}); // Trigger at (1,2), expires in 2 moves
        
        GameEngine engine;
        engine.loadCustomLevel(def);
        
        assert(engine.getTemporaryPaths()[0].isActive == false);
        
        engine.movePlayer(Direction::DOWN); // (1,2) - trigger hit!
        assert(engine.getTemporaryPaths()[0].isActive == true);
        
        engine.movePlayer(Direction::RIGHT); // (2,2) - move 1
        assert(engine.getTemporaryPaths()[0].isActive == true);
        
        engine.movePlayer(Direction::RIGHT); // (3,2) - move 2 (expires now)
        assert(engine.getTemporaryPaths()[0].isActive == false);
        
        std::cout << "Test D Passed." << std::endl;
    }

    std::cout << "ALL TESTS PASSED!" << std::endl;
}

int main() { runTests(); return 0; }
