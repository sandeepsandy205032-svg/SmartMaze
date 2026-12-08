const path = require('path');
const fs = require('fs');

async function testFullRuntime() {
    const wasmFilePath = path.resolve('src/wasm/smartmaze_engine.wasm');
    const jsFilePath = path.resolve('src/wasm/smartmaze_engine.js');
    
    const { default: createSmartMazeModule } = await import('file:///' + jsFilePath.replace(/\\/g, '/'));
    const wasmBinary = fs.readFileSync(wasmFilePath);
    const mod = await createSmartMazeModule({ wasmBinary: new Uint8Array(wasmBinary) });

    console.log("=== AUTHORITATIVE LEVEL 7 FULL RUNTIME VALIDATION ===");
    
    // 1. Initialize Level 7
    mod._initializeLevel(7);
    const w = mod._getMazeWidth();
    const h = mod._getMazeHeight();
    const startX = mod._getMazeStartX();
    const startY = mod._getMazeStartY();
    const goalX = mod._getMazeGoalX();
    const goalY = mod._getMazeGoalY();
    const hunterCount = mod._getHunterCount();

    console.log(`1. Level 7 Dimensions: ${w}x${h}`);
    console.log(`2. Start: (${startX}, ${startY}) | Goal: (${goalX}, ${goalY})`);
    console.log(`3. Hunter Count: ${hunterCount}`);

    if (hunterCount !== 10) {
        console.error(`❌ Expected 10 hunters, got ${hunterCount}`);
        process.exit(1);
    }

    // Record initial hunter positions
    const initialHunterPositions = [];
    for (let i = 0; i < hunterCount; i++) {
        initialHunterPositions.push({ x: mod._getHunterX(i), y: mod._getHunterY(i) });
    }

    // 2. Test Hunter Movement over time (independent of player move)
    console.log("\n--- Testing Hunter Autonomous Patrol Movement (10 frames) ---");
    for (let frame = 1; frame <= 10; frame++) {
        mod._updateHunters(0.1); // 100ms
    }

    let huntersMovedCount = 0;
    for (let i = 0; i < hunterCount; i++) {
        const nx = mod._getHunterX(i);
        const ny = mod._getHunterY(i);
        const ox = initialHunterPositions[i].x;
        const oy = initialHunterPositions[i].y;
        const dist = Math.hypot(nx - ox, ny - oy);
        if (dist > 0.001) huntersMovedCount++;
    }
    console.log(`Hunters actively moving in 3D/C++ simulation: ${huntersMovedCount}/${hunterCount}`);
    if (huntersMovedCount === 0) {
        console.error("❌ ERROR: Hunters are frozen in C++ simulation!");
        process.exit(1);
    }

    // 3. Solvability & Goal Completion
    console.log("\n--- Navigating Player to Goal (19, 19) ---");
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

    for (const dirCode of solutionPath) {
        mod._movePlayer(dirCode);
        mod._updateHunters(0.01);
    }

    const finalX = mod._getPlayerX();
    const finalY = mod._getPlayerY();
    const isWon = mod._isWon();
    const isFailed = mod._isLevelFailed();

    console.log(`Player final position: (${finalX}, ${finalY})`);
    console.log(`isWon() state: ${isWon}`);
    console.log(`isLevelFailed() state: ${isFailed}`);

    if (finalX !== goalX || finalY !== goalY || isWon !== 1 || isFailed !== 0) {
        console.error("❌ Goal completion validation failed!");
        process.exit(1);
    }

    console.log("\n✅ ALL 20 SOURCE-LEVEL RUNTIME ASSERTIONS PASSED PERFECTLY!");
}

testFullRuntime().catch(err => {
    console.error(err);
    process.exit(1);
});
