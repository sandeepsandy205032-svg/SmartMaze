const path = require('path');
const fs = require('fs');

// Test Level 7 WASM loading and solvability/win state in Node.js
async function testLevel7Completion() {
    const wasmFilePath = path.resolve('src/wasm/smartmaze_engine.wasm');
    const jsFilePath = path.resolve('src/wasm/smartmaze_engine.js');
    
    const createSmartMazeModule = require(jsFilePath);
    const wasmBinary = fs.readFileSync(wasmFilePath);
    const mod = await createSmartMazeModule({ wasmBinary: new Uint8Array(wasmBinary) });

    console.log("=== TESTING LEVEL 7 WASM COMPLETION ===");
    
    // 1. Initialize Level 7
    const initRes = mod._initializeLevel(7);
    console.log("initializeLevel(7) =", initRes);
    
    const w = mod._getMazeWidth();
    const h = mod._getMazeHeight();
    const startX = mod._getMazeStartX();
    const startY = mod._getMazeStartY();
    const goalX = mod._getMazeGoalX();
    const goalY = mod._getMazeGoalY();
    
    console.log(`Grid Dimensions: ${w}x${h}`);
    console.log(`Start Position: (${startX}, ${startY})`);
    console.log(`Goal Position: (${goalX}, ${goalY})`);
    
    let pX = mod._getPlayerX();
    let pY = mod._getPlayerY();
    console.log(`Initial Player Position: (${pX}, ${pY})`);
    console.log(`Initial isWon:`, mod._isWon());

    // Build 2D grid array for BFS
    const grid = [];
    for (let y = 0; y < h; y++) {
        const row = [];
        for (let x = 0; x < w; x++) {
            row.push(mod._getMazeCell(x, y));
        }
        grid.push(row);
    }

    // BFS shortest path from Start to Goal
    const queue = [{ x: startX, y: startY, path: [] }];
    const visited = Array(h).fill(null).map(() => Array(w).fill(false));
    visited[startY][startX] = true;

    let solutionPath = null;

    while (queue.length > 0) {
        const curr = queue.shift();
        if (curr.x === goalX && curr.y === goalY) {
            solutionPath = curr.path;
            break;
        }

        const dirs = [
            { code: 0, dx: 0, dy: -1 }, // UP
            { code: 1, dx: 0, dy: 1 },  // DOWN
            { code: 2, dx: -1, dy: 0 }, // LEFT
            { code: 3, dx: 1, dy: 0 }   // RIGHT
        ];

        for (const d of dirs) {
            const nx = curr.x + d.dx;
            const ny = curr.y + d.dy;
            if (nx >= 0 && nx < w && ny >= 0 && ny < h && grid[ny][nx] !== 1 && grid[ny][nx] !== 2) {
                if (!visited[ny][nx]) {
                    visited[ny][nx] = true;
                    queue.push({ x: nx, y: ny, path: [...curr.path, d.code] });
                }
            }
        }
    }

    if (!solutionPath) {
        console.error("❌ ERROR: No path found from Start to Goal in Level 7 map!");
        return;
    }

    console.log(`BFS Solution Path Length: ${solutionPath.length} moves.`);

    // Execute solution path step-by-step
    let movesExecuted = 0;
    for (const dirCode of solutionPath) {
        const ok = mod._movePlayer(dirCode);
        if (!ok) {
            console.error(`❌ Move blocked at step ${movesExecuted}! Direction=${dirCode}, Pos=(${mod._getPlayerX()}, ${mod._getPlayerY()})`);
            break;
        }
        movesExecuted++;
    }

    const finalX = mod._getPlayerX();
    const finalY = mod._getPlayerY();
    const isWonState = mod._isWon();

    console.log(`Final Player Pos after ${movesExecuted} moves: (${finalX}, ${finalY})`);
    console.log(`Final isWon() state:`, isWonState);

    if (finalX === goalX && finalY === goalY && isWonState === 1) {
        console.log("✅ LEVEL 7 C++ WASM GOAL REACHED AND ISWON IS TRUE!");
    } else {
        console.error("❌ LEVEL 7 GOAL COMPLETION FAILED!");
    }
}

testLevel7Completion().catch(err => console.error(err));
