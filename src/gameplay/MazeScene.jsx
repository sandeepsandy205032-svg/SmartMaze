/**
 * MazeScene.jsx — SmartMaze React Three Fiber Canvas Orchestrator
 *
 * Wraps the R3F <Canvas> and contains:
 *   - MazeRenderer3D (walls, floor, puzzle objects)
 *   - PlayerOrb3D (player sphere)
 *   - Camera controller (useCamera3D)
 *   - Lighting rig (ambient, hemisphere, directional with shadows)
 *   - Theme-responsive fog
 *
 * The Canvas renders with a transparent background so the existing
 * ThemeEnvironment.jsx artwork layer shows behind it.
 *
 * Architecture: C++ WASM → React state → props → this scene.
 * This component contains ZERO gameplay logic.
 */

import React, { useMemo, Suspense, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { useApp } from '../context/AppContext';
import { getTheme3D } from './themeConfig3D';
import MazeRenderer3D from './MazeRenderer3D';
import PlayerOrb3D from './PlayerOrb3D';
import HuntersRenderer3D from './HuntersRenderer3D';
import TreasureRenderer3D from './TreasureRenderer3D';
import { useCamera3D } from './useCamera3D';

// ============================================================================
// Inner scene component (must be inside Canvas to use R3F hooks)
// ============================================================================
function MazeSceneInner({
  grid,
  startPos,
  goalPos,
  switches,
  gates,
  pressurePlates,
  oneWayPaths,
  movingWalls,
  stateChanges,
  temporaryPaths,
  hiddenPaths,
  decoys = [],
  sequenceLocks,
  commitmentZones = [],
  routeSegments = [],
  mirrorZones = [],
  treasurePos = null,
  isTreasureStolen = false,
  isPaused = false,
  isCompleted = false,
  isLevelFailed = false,
  isReady = true,
  onPlayerCaught,
  playerPos,
  isMoving,
  blockedBump,
  switchActive,
  gateOpen,
  isFallingWalls,
  isBlind,
  visibleSet,
  focusPos,
  moveDir,
  gridWidth,
  gridHeight,
  gridBounds,
  themeConfig,
  reducedMotion,
  cameraMode,
}) {
  const visualPlayerPosRef = useRef(new THREE.Vector3());

  // Camera controller (runs in useFrame)
  useCamera3D({
    focusPos,
    playerPos,
    visualPlayerPosRef,
    moveDir,
    gridBounds,
    gridWidth,
    gridHeight,
    reducedMotion,
    cameraMode,
  });

  const isBoard = cameraMode === 'BOARD';

  return (
    <>
      {/* ================================================================
          LIGHTING RIG
          ================================================================ */}

      {/* Soft ambient fill */}
      <ambientLight
        color={0x606060}
        intensity={isBoard ? 3.75 : 2.5}
      />

      {/* Hemisphere light for natural sky/ground color variation */}
      <hemisphereLight
        color={0xdde6db} // soft sky
        groundColor={0x221f1b} // dark earth
        intensity={isBoard ? 2.25 : 1.8}
      />

      {/* Warm directional key light with soft shadows */}
      <directionalLight
        color={0xffdfc2}
        intensity={isBoard ? 3.9 : 3.0}
        position={[15, 35, 20]}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-near={0.5}
        shadow-camera-far={80}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
        shadow-bias={-0.0005}
      />

      {/* Subtle cool fill light */}
      <directionalLight
        color={0x8ab09e}
        intensity={isBoard ? 2.0 : 1.5}
        position={[-15, 25, -20]}
      />

      {/* Atmospheric fog */}
      <fog
        attach="fog"
        color={isBlind ? '#05070a' : themeConfig.fogColor}
        near={isBlind ? 8 : (isBoard ? 50 : 10)}
        far={isBlind ? 32 : (isBoard ? 300 : 60)}
      />

      {/* ================================================================
          MAZE GEOMETRY & PUZZLE OBJECTS
          ================================================================ */}
      <MazeRenderer3D
        grid={grid}
        startPos={startPos}
        goalPos={goalPos}
        switches={switches}
        gates={gates}
        pressurePlates={pressurePlates}
        oneWayPaths={oneWayPaths}
        movingWalls={movingWalls}
        stateChanges={stateChanges}
        temporaryPaths={temporaryPaths}
        hiddenPaths={hiddenPaths}
        decoys={decoys}
        sequenceLocks={sequenceLocks}
        commitmentZones={commitmentZones}
        routeSegments={routeSegments}
        mirrorZones={mirrorZones}
        switchActive={switchActive}
        gateOpen={gateOpen}
        isFallingWalls={isFallingWalls}
        isBlind={isBlind}
        visibleSet={visibleSet}
        blindCenterPos={isBlind ? playerPos : null}
        themeConfig={themeConfig}
      />

      {/* ================================================================
          ANCIENT TREASURE & RUIN GUARDIANS (HUNTERS)
          ================================================================ */}
      {treasurePos && (
        <TreasureRenderer3D
          position={treasurePos}
          isStolen={isTreasureStolen}
        />
      )}

      <HuntersRenderer3D
        isPaused={isPaused}
        isCompleted={isCompleted}
        isLevelFailed={isLevelFailed}
        isReady={isReady}
        onPlayerCaught={onPlayerCaught}
        isBlind={isBlind}
        visibleSet={visibleSet}
      />

      {/* ================================================================
          PLAYER ORB
          ================================================================ */}
      {playerPos && (
        <PlayerOrb3D
          pos={playerPos}
          isMoving={isMoving}
          blockedBump={blockedBump}
          playerLightColor={themeConfig.playerLightColor}
          playerLightIntensity={themeConfig.playerLightIntensity}
          playerLightDistance={themeConfig.playerLightDistance}
          reducedMotion={reducedMotion}
          visualPosRef={visualPlayerPosRef}
        />
      )}
    </>
  );
}

// ============================================================================
// MazeScene — Public component with Canvas wrapper
// ============================================================================
export default function MazeScene({
  grid,
  startPos,
  goalPos,
  switches,
  gates,
  pressurePlates,
  oneWayPaths,
  movingWalls,
  stateChanges,
  temporaryPaths,
  hiddenPaths,
  decoys = [],
  sequenceLocks,
  commitmentZones = [],
  routeSegments = [],
  mirrorZones = [],
  treasurePos = null,
  isTreasureStolen = false,
  isPaused = false,
  isCompleted = false,
  isLevelFailed = false,
  isReady = true,
  onPlayerCaught,
  playerPos,
  isMoving,
  blockedBump,
  switchActive,
  gateOpen,
  isFallingWalls,
  isBlind,
  visibleSet,
  focusPos,
  moveDir,
  gridWidth,
  gridHeight,
  cameraMode = 'EXPLORER',
}) {
  const { selectedTheme, reducedMotion } = useApp();
  const themeConfig = useMemo(() => getTheme3D(selectedTheme), [selectedTheme]);

  // Don't render until we have valid grid data
  if (!grid || !grid.length || !grid[0]) {
    return null;
  }

  return (
    <div className="smartmaze-3d-canvas-container">
      <Canvas
        shadows
        dpr={[1, Math.min(2, typeof window !== 'undefined' ? window.devicePixelRatio : 1)]}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        camera={{
          fov: 50,
          near: 0.1,
          far: 100,
          position: [
            (gridWidth - 1) / 2 + 6,
            14,
            (gridHeight - 1) / 2 + 6,
          ],
        }}
        style={{
          width: '100%',
          height: '100%',
          position: 'absolute',
          top: 0,
          left: 0,
        }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0);
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.1;
        }}
      >
        <Suspense fallback={null}>
          <MazeSceneInner
            grid={grid}
            startPos={startPos}
            goalPos={goalPos}
            switches={switches}
            gates={gates}
            pressurePlates={pressurePlates}
            oneWayPaths={oneWayPaths}
            movingWalls={movingWalls}
            stateChanges={stateChanges}
            temporaryPaths={temporaryPaths}
            hiddenPaths={hiddenPaths}
        decoys={decoys}
            sequenceLocks={sequenceLocks}
            commitmentZones={commitmentZones}
            routeSegments={routeSegments}
            mirrorZones={mirrorZones}
            treasurePos={treasurePos}
            isTreasureStolen={isTreasureStolen}
            isPaused={isPaused}
            isCompleted={isCompleted}
            isLevelFailed={isLevelFailed}
            isReady={isReady}
            onPlayerCaught={onPlayerCaught}
            playerPos={playerPos}
            isMoving={isMoving}
            blockedBump={blockedBump}
            switchActive={switchActive}
            gateOpen={gateOpen}
            isFallingWalls={isFallingWalls}
            isBlind={isBlind}
            visibleSet={visibleSet}
            focusPos={focusPos}
            moveDir={moveDir}
            gridWidth={gridWidth}
            gridHeight={gridHeight}
            themeConfig={themeConfig}
            reducedMotion={reducedMotion}
            cameraMode={cameraMode}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
