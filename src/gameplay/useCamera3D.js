/**
 * useCamera3D.js — SmartMaze Cinematic 3D Camera Controller
 *
 * Controls a Three.js PerspectiveCamera for elevated cinematic gameplay.
 * Supports four distinct camera modes: EXPLORER, CINEMATIC, TACTICAL, BOARD.
 */

import { useRef, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { gridToWorld } from './coordinateSystem';

const LERP_SPEED = 5.5;
const ROTATION_LERP_SPEED = 6.0;

/**
 * @param {Object} options
 * @param {Object} options.focusPos - Grid {x, y} to track (player, goal, or start)
 * @param {Object} options.moveDir - Movement direction {dx, dy}
 * @param {Object} options.gridBounds - Maze bounding box {minX, maxX, minY, maxY}
 * @param {number} options.gridWidth - Logical maze width
 * @param {number} options.gridHeight - Maze height in cells
 * @param {boolean} options.reducedMotion - prefers-reduced-motion
 * @param {string} options.cameraMode - 'EXPLORER' | 'CINEMATIC' | 'TACTICAL' | 'BOARD'
 */
export function useCamera3D({
  focusPos = { x: 0, y: 0 },
  moveDir = { dx: 0, dy: 0 },
  gridBounds = null,
  gridWidth = 15,
  gridHeight = 15,
  reducedMotion = false,
  cameraMode = 'EXPLORER',
  playerPos = null,
  visualPlayerPosRef = null,
}) {
  const { camera, size, gl } = useThree();
  const targetPosRef = useRef(new THREE.Vector3());
  const targetLookRef = useRef(new THREE.Vector3());
  const currentPosRef = useRef(new THREE.Vector3());
  const currentLookRef = useRef(new THREE.Vector3());
  const initialized = useRef(false);

  const lastFacingDir = useRef(new THREE.Vector2(0, -1));

  if (moveDir.dx !== 0 || moveDir.dy !== 0) {
    lastFacingDir.current.set(moveDir.dx, moveDir.dy).normalize();
  }

  // --- Explorer Mouse Orbit State ---
  const explorerOrbit = useRef({
    yaw: 35 * Math.PI / 180,
    pitch: Math.atan2(6.0 + 15 * 0.15, 5.0 + 15 * 0.15),
    distance: Math.hypot(6.0 + 15 * 0.15, 5.0 + 15 * 0.15),
    initialized: false
  });

  // Calculate default distance based on actual maze size once known
  if (!explorerOrbit.current.initialized && gridWidth > 0) {
    const maxDim = Math.max(gridWidth, gridHeight);
    const baseH = 6.0 + maxDim * 0.15;
    const baseD = 5.0 + maxDim * 0.15;
    explorerOrbit.current.distance = Math.hypot(baseH, baseD);
    explorerOrbit.current.pitch = Math.atan2(baseH, baseD);
    explorerOrbit.current.initialized = true;
  }

  useEffect(() => {
    const canvas = gl.domElement;
    if (!canvas) return;

    let isDragging = false;
    let lastX = 0;
    let lastY = 0;

    const onPointerDown = (e) => {
      // Only orbit in Explorer mode, and only left click (button 0)
      if (cameraMode !== 'EXPLORER' || e.button !== 0) return;
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const onPointerMove = (e) => {
      if (!isDragging || cameraMode !== 'EXPLORER') return;
      
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;

      // Adjust yaw and pitch
      explorerOrbit.current.yaw -= dx * 0.005; // Horizontal drag -> yaw
      explorerOrbit.current.pitch -= dy * 0.005; // Vertical drag -> pitch

      // Constrain pitch so we don't go under ground or perfectly top-down
      // roughly 15 degrees (0.26) to 80 degrees (1.4)
      explorerOrbit.current.pitch = Math.max(0.26, Math.min(1.4, explorerOrbit.current.pitch));
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    return () => {
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [gl, cameraMode]);

  const cameraParams = useMemo(() => {
    const activeWidth = gridBounds ? (gridBounds.maxX - gridBounds.minX + 1) : gridWidth;
    const activeHeight = gridBounds ? (gridBounds.maxY - gridBounds.minY + 1) : gridHeight;
    const maxDim = Math.max(activeWidth, activeHeight);
    
    const centerX = gridBounds ? (gridBounds.minX + gridBounds.maxX) / 2 : (gridWidth - 1) / 2;
    const centerY = gridBounds ? (gridBounds.minY + gridBounds.maxY) / 2 : (gridHeight - 1) / 2;
    
    let baseHeight = 6.0 + maxDim * 0.15;
    let baseDistance = 5.0 + maxDim * 0.15;
    let lookAheadStrength = 0.6;
    let azimuthDeg = 35;
    let targetIsCenter = false;
    let isThirdPerson = false;
    let isExplorer = false;
    let lookAtHeightOffset = 0;

    if (cameraMode === 'CINEMATIC') {
      baseHeight = 4.5; 
      baseDistance = 6.5; 
      lookAheadStrength = 0; 
      azimuthDeg = 0;
      isThirdPerson = true;
      lookAtHeightOffset = 1.0;
    } else if (cameraMode === 'TACTICAL') {
      baseHeight = 14.0 + maxDim * 0.3; 
      baseDistance = 6.0 + maxDim * 0.1; 
      lookAheadStrength = 0.2; 
      azimuthDeg = 45;
    } else if (cameraMode === 'BOARD') {
      const aspect = size.width / size.height || 1;
      const vFovRad = THREE.MathUtils.degToRad(camera.fov / 2);
      
      const heightFitDist = (activeHeight / 2) / Math.tan(vFovRad);
      const widthFitDist = (activeWidth / 2) / (Math.tan(vFovRad) * aspect);
      
      // Use ~15% margin so the maze perfectly fills 80-90% of the screen
      const fitDistance = Math.max(heightFitDist, widthFitDist) * 1.15; 
      
      baseHeight = fitDistance; 
      baseDistance = 0.001; // Extremely subtle offset to avoid up-vector singularity
      
      targetIsCenter = true;
      lookAheadStrength = 0;
      azimuthDeg = 0;
    } else {
      isExplorer = true;
    }

    const azimuthRad = (azimuthDeg * Math.PI) / 180;
    const offsetX = Math.sin(azimuthRad) * baseDistance;
    const offsetZ = Math.cos(azimuthRad) * baseDistance;

    return { 
      centerX, centerY, baseHeight, baseDistance, 
      offsetX, offsetZ, lookAheadStrength, 
      targetIsCenter, isThirdPerson, isExplorer, lookAtHeightOffset 
    };
  }, [gridWidth, gridHeight, gridBounds, cameraMode, camera.fov, size.width, size.height]);

  // Request debug logging on mode switch
  useEffect(() => {
    if (cameraMode === 'BOARD') {
      const minWorld = gridToWorld(0, 0, 0);
      const maxWorld = gridToWorld(gridWidth - 1, gridHeight - 1, 0);
      
      console.log(`[DEBUG] BOARD MODE ACTIVATED`);
      console.log(`Maze world bounds:`);
      console.log(`minX: ${minWorld.x}`);
      console.log(`maxX: ${maxWorld.x}`);
      console.log(`minZ: ${minWorld.z}`);
      console.log(`maxZ: ${maxWorld.z}`);
      
      console.log(`Maze center:`);
      console.log(`X: ${cameraParams.centerX} (Grid)`);
      console.log(`Z: ${cameraParams.centerY} (Grid)`);
    }
  }, [cameraMode, gridWidth, gridHeight, cameraParams]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);

    let focusX = focusPos.x;
    let focusZ = focusPos.y;

    // If we are tracking the player, track the visual interpolated position!
    if (visualPlayerPosRef && visualPlayerPosRef.current && (!focusPos || (playerPos && focusPos.x === playerPos.x && focusPos.y === playerPos.y))) {
      focusX = visualPlayerPosRef.current.x;
      focusZ = visualPlayerPosRef.current.y;
    }

    if (cameraParams.targetIsCenter) {
      focusX = cameraParams.centerX;
      focusZ = cameraParams.centerY;
    }

    const { x: worldX, z: worldZ } = gridToWorld(focusX, focusZ, 0);

    if (cameraParams.isThirdPerson) {
      const backX = -lastFacingDir.current.x * cameraParams.baseDistance;
      const backZ = -lastFacingDir.current.y * cameraParams.baseDistance;

      targetPosRef.current.set(
        worldX + backX,
        cameraParams.baseHeight,
        worldZ + backZ
      );

      targetLookRef.current.set(
        worldX,
        cameraParams.lookAtHeightOffset,
        worldZ
      );
    } else if (cameraParams.isExplorer) {
      // Explorer Orbit Calculation
      const yaw = explorerOrbit.current.yaw;
      const pitch = explorerOrbit.current.pitch;
      const dist = explorerOrbit.current.distance;

      // Horizontal distance on XZ plane
      const flatDist = Math.cos(pitch) * dist;
      
      const offsetX = Math.sin(yaw) * flatDist;
      const offsetZ = Math.cos(yaw) * flatDist;
      const heightY = Math.sin(pitch) * dist;

      const lookAheadX = (moveDir.dx || 0) * cameraParams.lookAheadStrength;
      const lookAheadZ = (moveDir.dy || 0) * cameraParams.lookAheadStrength;

      targetPosRef.current.set(
        worldX + offsetX + lookAheadX * 0.3,
        heightY,
        worldZ + offsetZ + lookAheadZ * 0.3
      );

      targetLookRef.current.set(
        worldX + lookAheadX,
        0,
        worldZ + lookAheadZ
      );
    } else {
      const lookAheadX = (moveDir.dx || 0) * cameraParams.lookAheadStrength;
      const lookAheadZ = (moveDir.dy || 0) * cameraParams.lookAheadStrength;

      targetPosRef.current.set(
        worldX + cameraParams.offsetX + lookAheadX * 0.3,
        cameraParams.baseHeight,
        worldZ + cameraParams.offsetZ + lookAheadZ * 0.3
      );

      targetLookRef.current.set(
        worldX + lookAheadX,
        0,
        worldZ + lookAheadZ
      );
    }

    if (!initialized.current) {
      currentPosRef.current.copy(targetPosRef.current);
      currentLookRef.current.copy(targetLookRef.current);
      camera.position.copy(currentPosRef.current);
      camera.lookAt(currentLookRef.current);
      initialized.current = true;
      return;
    }

    if (reducedMotion) {
      camera.position.copy(targetPosRef.current);
      camera.lookAt(targetLookRef.current);
      return;
    }

    const posLerp = 1 - Math.exp(-LERP_SPEED * dt);
    const lookLerp = 1 - Math.exp(-ROTATION_LERP_SPEED * dt);

    currentPosRef.current.lerp(targetPosRef.current, posLerp);
    currentLookRef.current.lerp(targetLookRef.current, lookLerp);

    camera.position.copy(currentPosRef.current);
    camera.lookAt(currentLookRef.current);
  });
}
