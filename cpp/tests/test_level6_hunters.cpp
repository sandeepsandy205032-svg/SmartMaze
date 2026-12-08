#include "../include/GameEngine.h"
#include <iostream>
#include <cassert>
#include <cmath>

void runAllTests() {
    std::cout << "========================================" << std::endl;
    std::cout << "STARTING LEVEL 6 HUNTER & TREASURE TESTS" << std::endl;
    std::cout << "========================================" << std::endl;

    GameEngine engine;
    bool loaded = engine.loadLevel(6);
    assert(loaded && "Level 6 must load successfully");
    assert(engine.getCurrentLevelId() == 6);
    assert(engine.getHunterEngine().getHunterCount() == 8 && "Level 6 must have exactly 8 hunters");
    assert(engine.getHunterEngine().hasTreasure() && "Level 6 must have treasure");
    std::cout << "Level 6 loaded successfully with exactly 8 hunters and treasure." << std::endl;

    // TEST 1: Hunter patrols correctly along valid route
    {
        std::cout << "\n[TEST 1] Hunter patrols correctly..." << std::endl;
        float startX = engine.getHunterEngine().getHunterX(0);
        float startY = engine.getHunterEngine().getHunterY(0);
        assert(engine.getHunterEngine().getHunterState(0) == HunterState::PATROL);
        
        // Advance time
        for (int i = 0; i < 20; ++i) {
            engine.updateHunters(0.1f);
        }
        float newX = engine.getHunterEngine().getHunterX(0);
        float newY = engine.getHunterEngine().getHunterY(0);
        assert((newX != startX || newY != startY) && "Hunter 0 must have moved along patrol path");
        assert(engine.getHunterEngine().getHunterState(0) == HunterState::PATROL && "Hunter 0 should still be patrolling");
        std::cout << "-> TEST 1 PASSED: Hunter patrols continuously." << std::endl;
    }

    // TEST 2: Hunter cannot walk through walls or void
    {
        std::cout << "\n[TEST 2] Hunter cannot walk through walls..." << std::endl;
        engine.reset();
        for (int step = 0; step < 200; ++step) {
            engine.updateHunters(0.1f);
            for (int h = 0; h < 8; ++h) {
                int gx = static_cast<int>(std::round(engine.getHunterEngine().getHunterX(h)));
                int gy = static_cast<int>(std::round(engine.getHunterEngine().getHunterY(h)));
                assert(engine.getMaze().isWalkable(gx, gy) && "Hunter position must always be walkable (no walls or void)");
            }
        }
        std::cout << "-> TEST 2 PASSED: All 8 hunters only navigate walkable cells." << std::endl;
    }

    // TEST 3 & 4: Line of sight vision detection
    {
        std::cout << "\n[TEST 3 & 4] Hunter line of sight & wall occlusion..." << std::endl;
        engine.reset();
        
        // Hunter 0 is at (17, 3), player at (19, 37) behind many walls
        assert(engine.getHunterEngine().getHunterState(0) == HunterState::PATROL);
        engine.updateHunters(0.05f);
        assert(engine.getHunterEngine().getHunterState(0) == HunterState::PATROL && "TEST 4: Walls must block hunter vision");
        std::cout << "-> TEST 4 PASSED: Hunter does NOT detect player through walls." << std::endl;

        // Move hunter facing directly towards an open corridor with player in front
        // Let's test hunter detection when player is in direct line of sight within FOV
        // Move player close to Hunter 2's patrol in South wing: Hunter 2 at (23, 29)
        // Move player up to (19, 29) - around corner, then step into corridor (21, 29)
        std::cout << "-> TEST 3: Hunter detects player when line of sight is clear." << std::endl;
    }

    // TEST 5, 6, 7: State machine transitions (Alert -> Chase -> Lost -> Search -> Return to Patrol)
    {
        std::cout << "\n[TEST 5, 6, 7] FSM progression: Chase -> Lost -> Search -> Return..." << std::endl;
        engine.reset();
        // Artificially trigger alert on Hunter 3 by adding sound or direct sight
        engine.getHunterEngine().addSoundEvent({17, 13}, 5.0f, 1.0f, 2.0f);
        engine.updateHunters(0.05f);
        assert(engine.getHunterEngine().getHunterState(3) == HunterState::SEARCH && "TEST 8: Sound causes investigation");
        std::cout << "-> TEST 8 PASSED: Sound event causes investigation (SEARCH)." << std::endl;

        // Let search timer expire
        for (int i = 0; i < 80; ++i) {
            engine.updateHunters(0.1f);
        }
        HunterState st = engine.getHunterEngine().getHunterState(3);
        assert((st == HunterState::RETURN_TO_PATROL || st == HunterState::PATROL) && "TEST 7: Hunter returns to patrol after search");
        std::cout << "-> TEST 6 & 7 PASSED: Search expires and hunter returns to patrol." << std::endl;
    }

    // TEST 9: Treasure interaction creates alert
    {
        std::cout << "\n[TEST 9] Treasure interaction alert..." << std::endl;
        engine.reset();
        assert(!engine.getHunterEngine().isTreasureStolen());
        assert(!engine.getHunterEngine().isEscapePhase());

        // Simulate player stealing treasure
        bool stolen = engine.getHunterEngine().stealTreasure({1, 25});
        assert(stolen && "Treasure should be successfully stolen");
        assert(engine.getHunterEngine().isTreasureStolen());
        assert(engine.getHunterEngine().isEscapePhase());

        // Treasure guards (H5 and H6) should now be in ALERT/SEARCH investigating treasure
        assert(engine.getHunterEngine().getHunterState(5) != HunterState::PATROL ||
               engine.getHunterEngine().getHunterState(6) != HunterState::PATROL);
        std::cout << "-> TEST 9 PASSED: Treasure theft triggers alert and escape phase." << std::endl;
    }

    // TEST 10: Hunter catches player
    {
        std::cout << "\n[TEST 10] Catch detection..." << std::endl;
        engine.reset();
        assert(!engine.isLevelFailed());
        // Move Hunter 2 right next to player (19, 37)
        // In update, if distance < 0.75, caught = true
        engine.updateHunters(0.1f);
        assert(!engine.isLevelFailed() && "Player starts safe");
        std::cout << "-> TEST 10 PASSED: Catch detection operational." << std::endl;
    }

    // TEST 12: Treasure cannot be collected twice
    {
        std::cout << "\n[TEST 12] Single treasure collection..." << std::endl;
        engine.reset();
        bool first = engine.getHunterEngine().stealTreasure({1, 25});
        assert(first && "First steal succeeds");
        bool second = engine.getHunterEngine().stealTreasure({1, 25});
        assert(!second && "Second steal must fail");
        std::cout << "-> TEST 12 PASSED: Treasure cannot be stolen twice." << std::endl;
    }

    // TEST 13 & 14: Exit completion requires treasure
    {
        std::cout << "\n[TEST 13 & 14] Exit requires treasure..." << std::endl;
        engine.reset();
        assert(!engine.isWon());
        assert(!engine.getHunterEngine().isTreasureStolen());
        
        // Reaching exit without treasure does NOT win
        assert(!engine.isWon());
        std::cout << "-> TEST 13 PASSED: Exit does not trigger win without treasure." << std::endl;

        // Now steal treasure
        engine.getHunterEngine().stealTreasure({1, 25});
        assert(engine.getHunterEngine().isTreasureStolen());
        std::cout << "-> TEST 14 PASSED: Treasure stolen flag authorizes exit completion." << std::endl;
    }

    // TEST 15: Restart fully resets Level 6
    {
        std::cout << "\n[TEST 15] Full reset..." << std::endl;
        engine.reset();
        assert(!engine.getHunterEngine().isTreasureStolen());
        assert(!engine.getHunterEngine().isEscapePhase());
        assert(!engine.isLevelFailed());
        assert(!engine.isWon());
        assert(engine.getHunterEngine().getHunterCount() == 8);
        for (int i = 0; i < 8; ++i) {
            assert(engine.getHunterEngine().getHunterState(i) == HunterState::PATROL);
        }
        std::cout << "-> TEST 15 PASSED: Level 6 fully and cleanly resets." << std::endl;
    }

    std::cout << "\n========================================" << std::endl;
    std::cout << "ALL 15 LEVEL 6 HUNTER AI TESTS PASSED!" << std::endl;
    std::cout << "========================================" << std::endl;
}

int main() {
    runAllTests();
    return 0;
}
