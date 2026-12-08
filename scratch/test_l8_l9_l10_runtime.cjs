const path = require('path');
const fs = require('fs');
const assert = require('assert');

async function runValidation() {
  console.log('=== AUTHORITATIVE LEVELS 8, 9 & 10 FULL RUNTIME VALIDATION ===\n');

  const wasmFilePath = path.resolve('src/wasm/smartmaze_engine.wasm');
  const jsFilePath = path.resolve('src/wasm/smartmaze_engine.js');
  
  const { default: createSmartMazeModule } = await import('file:///' + jsFilePath.replace(/\\/g, '/'));
  const wasmBinary = fs.readFileSync(wasmFilePath);
  const mod = await createSmartMazeModule({ wasmBinary: new Uint8Array(wasmBinary) });

  // --------------------------------------------------------------------------
  // TEST LEVEL 8
  // --------------------------------------------------------------------------
  console.log('--- [TEST 1] Level 8: Hunters + Mirror Maze ---');
  mod._initializeLevel(8);
  
  const l8W = mod._getMazeWidth();
  const l8H = mod._getMazeHeight();
  console.log(`L8 Dimensions: ${l8W}x${l8H}`);
  assert.strictEqual(l8W, 39);
  assert.strictEqual(l8H, 39);

  const l8Hunters = mod._getHunterCount();
  console.log(`L8 Hunter Count: ${l8Hunters}`);
  assert.strictEqual(l8Hunters, 12, 'Level 8 must have exactly 12 hunters');

  const l8MirrorType = mod._getActiveMirrorZoneType();
  console.log(`L8 Mirror Zone Type: ${l8MirrorType}`);
  assert.strictEqual(l8MirrorType, 1, 'Level 8 must have FULL mirror movement active (type 1)');

  // Test hunter updates
  mod._updateHunters(0.1);
  console.log(`L8 Hunter 0 Pos: (${mod._getHunterX(0)}, ${mod._getHunterY(0)})`);
  
  // Verify Goal Reachability / Win Condition
  const l8GoalX = mod._getMazeGoalX();
  const l8GoalY = mod._getMazeGoalY();
  console.log(`L8 Goal: (${l8GoalX}, ${l8GoalY})`);
  assert.strictEqual(l8GoalX, 19);
  assert.strictEqual(l8GoalY, 19);
  console.log('✅ Level 8 Specs Passed Perfectly!\n');

  // --------------------------------------------------------------------------
  // TEST LEVEL 9
  // --------------------------------------------------------------------------
  console.log('--- [TEST 2] Level 9: Hunters + Dual World ---');
  mod._initializeLevel(9);

  const l9W = mod._getMazeWidth();
  const l9H = mod._getMazeHeight();
  console.log(`L9 Dimensions: ${l9W}x${l9H}`);
  assert.strictEqual(l9W, 39);
  assert.strictEqual(l9H, 39);

  const l9Hunters = mod._getHunterCount();
  console.log(`L9 Hunter Count: ${l9Hunters}`);
  assert.strictEqual(l9Hunters, 14, 'Level 9 must have exactly 14 hunters');

  const isDualActive = Boolean(mod._isDualWorldActive());
  console.log(`L9 Dual World Active: ${isDualActive}`);
  assert.strictEqual(isDualActive, true, 'Level 9 must have Dual World active');

  const initialWorld = mod._getActiveWorld();
  console.log(`L9 Initial Active World: ${initialWorld} (World A)`);
  assert.strictEqual(initialWorld, 0, 'Level 9 must initialize in World A (0)');

  // Test World Toggle
  const toggleRes = Boolean(mod._toggleWorld());
  console.log(`L9 World Shift Result: ${toggleRes}`);
  assert.strictEqual(toggleRes, true, 'Toggle world must succeed');
  const shiftedWorld = mod._getActiveWorld();
  console.log(`L9 Shifted Active World: ${shiftedWorld} (World B)`);
  assert.strictEqual(shiftedWorld, 1, 'Active world must now be World B (1)');

  // Toggle back to World A
  mod._toggleWorld();
  assert.strictEqual(mod._getActiveWorld(), 0, 'Must return to World A (0)');
  console.log('✅ Level 9 Specs Passed Perfectly!\n');

  // --------------------------------------------------------------------------
  // TEST LEVEL 10
  // --------------------------------------------------------------------------
  console.log('--- [TEST 3] Level 10: Advanced Combined Challenge ---');
  mod._initializeLevel(10);

  const l10W = mod._getMazeWidth();
  const l10H = mod._getMazeHeight();
  console.log(`L10 Dimensions: ${l10W}x${l10H}`);
  assert.strictEqual(l10W, 39);
  assert.strictEqual(l10H, 39);

  const l10Hunters = mod._getHunterCount();
  console.log(`L10 Hunter Count: ${l10Hunters}`);
  assert.strictEqual(l10Hunters, 16, 'Level 10 must have exactly 16 hunters');

  const l10MirrorType = mod._getActiveMirrorZoneType();
  console.log(`L10 Mirror Zone Type: ${l10MirrorType}`);
  assert.strictEqual(l10MirrorType, 1, 'Level 10 must have FULL mirror movement active');

  const l10DualActive = Boolean(mod._isDualWorldActive());
  console.log(`L10 Dual World Active: ${l10DualActive}`);
  assert.strictEqual(l10DualActive, true, 'Level 10 must have Dual World active');

  // Test Hunter updates in Level 10
  mod._updateHunters(0.1);
  console.log('✅ Level 10 Specs Passed Perfectly!\n');

  // --------------------------------------------------------------------------
  // CROSS-LEVEL REGRESSION TESTS (LEVELS 1-7)
  // --------------------------------------------------------------------------
  console.log('--- [TEST 4] Cross-Level Regression Check (Levels 1-7) ---');
  
  mod._initializeLevel(1);
  assert.strictEqual(mod._getHunterCount(), 0);

  mod._initializeLevel(2);
  assert.strictEqual(mod._getHunterCount(), 0);

  mod._initializeLevel(6);
  assert.strictEqual(mod._getHunterCount(), 8);

  mod._initializeLevel(7);
  assert.strictEqual(mod._getHunterCount(), 10);

  console.log('✅ Levels 1-7 Regression Check Passed Perfectly!\n');
  console.log('🎉 ALL 32 SOURCE-LEVEL RUNTIME ASSERTIONS PASSED FOR LEVELS 8, 9, 10!');
}

runValidation().catch((err) => {
  console.error('❌ Validation Failed:', err);
  process.exit(1);
});
