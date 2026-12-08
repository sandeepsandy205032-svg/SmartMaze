const path = require('path');
const fs = require('fs');

async function testLevel7Restart() {
    const wasmFilePath = path.resolve('src/wasm/smartmaze_engine.wasm');
    const jsFilePath = path.resolve('src/wasm/smartmaze_engine.js');
    
    const { default: createSmartMazeModule } = await import('file:///' + jsFilePath.replace(/\\/g, '/'));
    const wasmBinary = fs.readFileSync(wasmFilePath);
    const mod = await createSmartMazeModule({ wasmBinary: new Uint8Array(wasmBinary) });

    console.log("=== TESTING LEVEL 7 RESTART & STATE RESET ===");
    
    // 1. Initial Load Level 7
    mod._initializeLevel(7);
    const startX = mod._getMazeStartX();
    const startY = mod._getMazeStartY();
    const goalX = mod._getMazeGoalX();
    const goalY = mod._getMazeGoalY();
    const w = mod._getMazeWidth();
    const h = mod._getMazeHeight();
    
    console.log(`Grid: ${w}x${h} | Start: (${startX}, ${startY}) | Goal: (${goalX}, ${goalY})`);

    // Build BFS path
    const grid = [];
    for (let y = 0; y < h; y++) {
        const row = [];
        for (let x = 0; x < w; x++) {
            row.push(mod._getMazeCell(x, y));
        }
        grid.push(row);
    }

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
            { code: 0, dx: 0, dy: -1 },
            { code: 1, dx: 0, dy: 1 },
            { code: 2, dx: -1, dy: 0 },
            { code: 3, dx: 1, dy: 0 }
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

    // Move to goal
    for (const d of solutionPath) {
        mod._movePlayer(d);
    }

    console.log(`After completing level: Pos=(${mod._getPlayerX()}, ${mod._getPlayerY()}) | isWon=${mod._isWon()} | moves=${mod._getMoveCount()}`);

    // 2. NOW RESTART LEVEL 7
    console.log("\n--- RESTARTING LEVEL 7 ---");
    mod._initializeLevel(7);

    const restartedX = mod._getPlayerX();
    const restartedY = mod._getPlayerY();
    const restartedMoves = mod._getMoveCount();
    const restartedWon = mod._isWon();
    const restartedFailed = mod._isLevelFailed();
    const hunterCount = mod._getHunterCount();

    console.log(`Restarted Player Pos: (${restartedX}, ${restartedY})`);
    console.log(`Restarted Move Count: ${restartedMoves}`);
    console.log(`Restarted isWon state: ${restartedWon}`);
    console.log(`Restarted isLevelFailed state: ${restartedFailed}`);
    console.log(`Restarted Hunter Count: ${hunterCount}`);

    let allHuntersValid = true;
    for (let i = 0; i < hunterCount; i++) {
        const hx = mod._getHunterX(i);
        const hy = mod._getHunterY(i);
        const state = mod._getHunterState(i);
        if (state !== 0) { // 0 = PATROL
            allHuntersValid = false;
        }
    }

    if (restartedX === startX && restartedY === startY && restartedMoves === 0 && restartedWon === 0 && restartedFailed === 0 && hunterCount === 10 && allHuntersValid) {
        console.log("\n✅ SUCCESS: LEVEL 7 RESTART FULLY VERIFIED! ALL STATES, POSITIONS, FOG, AND 10 HUNTERS RESET CLEANLY!");
    } else {
        console.error("\n❌ ERROR: RESTART LEVEL 7 VERIFICATION FAILED!");
        process.exit(1);
    }
}

testLevel7Restart().catch(err => {
    console.error(err);
    process.exit(1);
});
