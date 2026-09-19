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

import React, { useMemo, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { useApp } from '../context/AppContext';
import { getTheme3D } from './themeConfig3D';
import MazeRenderer3D from './MazeRenderer3D';
import PlayerOrb3D from './PlayerOrb3D';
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
  playerPos,
  isMoving,
  blockedBump,
  switchActive,
  gateOpen,
  isFallingWalls,
  isBlind,
  focusPos,
  moveDir,
  gridWidth,
  gridHeight,
  themeConfig,
  reducedMotion,
}) {
  // Camera controller (runs in useFrame)
  useCamera3D({
    focusPos,
    moveDir,
    gridWidth,
    gridHeight,
    reducedMotion,
  });

  return (
    <>
      {/* ================================================================
          LIGHTING RIG
          ================================================================ */}

      {/* Low ambient fill */}
      <ambientLight
        color={themeConfig.ambientColor}
        intensity={themeConfig.ambientIntensity}
      />

      {/* Hemisphere light for natural sky/ground color variation */}
      <hemisphereLight
        color={themeConfig.hemiSkyColor}
        groundColor={themeConfig.hemiGroundColor}
        intensity={themeConfig.hemiIntensity}
      />

      {/* Directional key light with soft shadows */}
      <directionalLight
        color={themeConfig.dirColor}
        intensity={themeConfig.dirIntensity}
        position={themeConfig.dirPosition}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-near={0.5}
        shadow-camera-far={60}
        shadow-camera-left={-25}
        shadow-camera-right={25}
        shadow-camera-top={25}
        shadow-camera-bottom={-25}
        shadow-bias={-0.0005}
      />

      {/* Atmospheric fog */}
      <fog
        attach="fog"
        color={themeConfig.fogColor}
        near={themeConfig.fogNear}
        far={themeConfig.fogFar}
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
        switchActive={switchActive}
        gateOpen={gateOpen}
        isFallingWalls={isFallingWalls}
        isBlind={isBlind}
        blindCenterPos={isBlind ? playerPos : null}
        themeConfig={themeConfig}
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
  playerPos,
  isMoving,
  blockedBump,
  switchActive,
  gateOpen,
  isFallingWalls,
  isBlind,
  focusPos,
  moveDir,
  gridWidth,
  gridHeight,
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
            playerPos={playerPos}
            isMoving={isMoving}
            blockedBump={blockedBump}
            switchActive={switchActive}
            gateOpen={gateOpen}
            isFallingWalls={isFallingWalls}
            isBlind={isBlind}
            focusPos={focusPos}
            moveDir={moveDir}
            gridWidth={gridWidth}
            gridHeight={gridHeight}
            themeConfig={themeConfig}
            reducedMotion={reducedMotion}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
