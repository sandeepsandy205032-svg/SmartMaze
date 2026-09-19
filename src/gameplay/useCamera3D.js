/**
 * useCamera3D.js — SmartMaze Cinematic 3D Camera Controller
 *
 * Controls a Three.js PerspectiveCamera for elevated cinematic gameplay.
 * Smooth tracking toward player, subtle look-ahead, adapts to maze size.
 *
 * Camera architecture:
 *   - ~55° elevation from horizontal
 *   - ~25° azimuth offset
 *   - Smooth lerp tracking (no snapping)
 *   - Height/distance scales with maze dimensions
 *   - Intro phase can target goal or start instead of player
 */

import { useRef, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

const LERP_SPEED = 2.5;
const LOOK_AHEAD_STRENGTH = 0.6;

/**
 * @param {Object} options
 * @param {Object} options.focusPos - Grid {x, y} to track (player, goal, or start)
 * @param {Object} options.moveDir - Movement direction {dx, dy}
 * @param {number} options.gridWidth - Maze width in cells
 * @param {number} options.gridHeight - Maze height in cells
 * @param {boolean} options.reducedMotion - prefers-reduced-motion
 */
export function useCamera3D({
  focusPos = { x: 0, y: 0 },
  moveDir = { dx: 0, dy: 0 },
  gridWidth = 15,
  gridHeight = 15,
  reducedMotion = false,
}) {
  const { camera } = useThree();
  const targetPosRef = useRef(new THREE.Vector3());
  const targetLookRef = useRef(new THREE.Vector3());
  const currentPosRef = useRef(new THREE.Vector3());
  const currentLookRef = useRef(new THREE.Vector3());
  const initialized = useRef(false);

  // Calculate ideal camera parameters based on maze size
  const cameraParams = useMemo(() => {
    const maxDim = Math.max(gridWidth, gridHeight);
    // Maze center in world coordinates
    const centerX = (gridWidth - 1) / 2;
    const centerZ = (gridHeight - 1) / 2;

    // Camera distance/height scales with maze size to avoid cropping
    // Target: ~55° elevation, ~25° azimuth
    const baseHeight = 14 + maxDim * 0.45;
    const baseDistance = 10 + maxDim * 0.3;

    // Azimuth offset (25° in radians)
    const azimuthRad = (25 * Math.PI) / 180;
    const offsetX = Math.sin(azimuthRad) * baseDistance;
    const offsetZ = Math.cos(azimuthRad) * baseDistance;

    return { centerX, centerZ, baseHeight, offsetX, offsetZ };
  }, [gridWidth, gridHeight]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1); // Clamp delta to avoid jumps

    // Target world position of focus point
    const worldX = focusPos.x;
    const worldZ = focusPos.y; // Grid Y → World Z

    // Look-ahead offset in movement direction
    const lookAheadX = (moveDir.dx || 0) * LOOK_AHEAD_STRENGTH;
    const lookAheadZ = (moveDir.dy || 0) * LOOK_AHEAD_STRENGTH;

    // Camera target position: offset from focus point
    targetPosRef.current.set(
      worldX + cameraParams.offsetX + lookAheadX * 0.3,
      cameraParams.baseHeight,
      worldZ + cameraParams.offsetZ + lookAheadZ * 0.3
    );

    // Camera look-at target: focus point with subtle look-ahead
    targetLookRef.current.set(
      worldX + lookAheadX,
      0,
      worldZ + lookAheadZ
    );

    if (!initialized.current) {
      // First frame: snap to position
      currentPosRef.current.copy(targetPosRef.current);
      currentLookRef.current.copy(targetLookRef.current);
      camera.position.copy(currentPosRef.current);
      camera.lookAt(currentLookRef.current);
      initialized.current = true;
      return;
    }

    if (reducedMotion) {
      // Instant positioning for reduced motion
      camera.position.copy(targetPosRef.current);
      camera.lookAt(targetLookRef.current);
      return;
    }

    // Smooth lerp for position and look-at
    const lerpFactor = 1 - Math.exp(-LERP_SPEED * dt);

    currentPosRef.current.lerp(targetPosRef.current, lerpFactor);
    currentLookRef.current.lerp(targetLookRef.current, lerpFactor);

    camera.position.copy(currentPosRef.current);
    camera.lookAt(currentLookRef.current);
  });
}
