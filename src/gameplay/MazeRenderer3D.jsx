/**
 * MazeRenderer3D.jsx — SmartMaze 3D Architectural Labyrinth Renderer
 *
 * Generates genuine Three.js geometry from C++/WASM maze grid data.
 * Renders walls, floor, start, goal, and all 10 puzzle mechanisms as real 3D objects.
 *
 * Grid mapping:
 *   Grid X → Three.js X
 *   Grid Y → Three.js Z
 *   Vertical → Y
 *
 * Wall dimensions: 1 × 1.2 × 1 (width × height × depth)
 * Cell size: 1 × 1
 *
 * All visual state comes from props (sourced from C++ WASM).
 * This component contains ZERO gameplay logic.
 */

import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Instances, Instance } from '@react-three/drei';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { PUZZLE_COLORS } from './themeConfig3D';

const WALL_HEIGHT = 1.2;
const FLOOR_Y = 0;
const WALL_Y = WALL_HEIGHT / 2; // Center of wall box

// Deterministic pseudo-random for instance variation
const getRand = (x, y, seed) => ((Math.sin(x * 12.9898 + y * 78.233 + seed) * 43758.5453) % 1);


// ============================================================================
// Procedural Texture Generation
// ============================================================================
function createWallTexture() {
  const canvas = document.createElement('canvas');
  const size = 512;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  
  ctx.fillStyle = '#b0b0b0';
  ctx.fillRect(0, 0, size, size);
  
  const rows = 3;
  const rowHeight = size / rows;
  
  for (let y = 0; y < rows; y++) {
    const cols = (Math.random() > 0.5 ? 2 : 3);
    const colWidth = size / cols;
    const offset = (y % 2) * (colWidth * 0.4);
    
    for (let x = -1; x < cols + 1; x++) {
      const vx = x * colWidth + offset + (Math.random() * 20 - 10);
      const rightX = vx + colWidth + (Math.random() * 20 - 10);
      const topY = y * rowHeight;
      const bottomY = (y + 1) * rowHeight;
      const width = rightX - vx;
      
      const shade = Math.random() * 40 - 20;
      ctx.fillStyle = `rgba(${128+shade},${128+shade},${128+shade},0.15)`;
      ctx.fillRect(vx, topY, width, rowHeight);
      
      ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.fillRect(vx, topY, width, 6); 
      ctx.fillRect(vx, topY, 6, rowHeight); 
      
      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.fillRect(vx, bottomY - 6, width, 6); 
      ctx.fillRect(rightX - 6, topY, 6, rowHeight); 
      
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#222222';
      ctx.strokeRect(vx, topY, width, rowHeight);
    }
  }
  
  const imgData = ctx.getImageData(0, 0, size, size);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const noise = (Math.random() - 0.5) * 25; 
    data[i] = Math.max(0, Math.min(255, data[i] + noise));
    data[i+1] = Math.max(0, Math.min(255, data[i+1] + noise));
    data[i+2] = Math.max(0, Math.min(255, data[i+2] + noise));
  }
  ctx.putImageData(imgData, 0, 0);
  
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

function createFloorTexture() {
  const canvas = document.createElement('canvas');
  const size = 512;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  
  ctx.fillStyle = '#9e9e9e';
  ctx.fillRect(0, 0, size, size);
  
  // Huge slabs for playable floor, no deep bevels, subtle cracks
  const rows = 2;
  const rowHeight = size / rows;
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < 2; x++) {
      const vx = x * (size/2) + (Math.random() * 20 - 10);
      const rightX = vx + (size/2) + (Math.random() * 20 - 10);
      const topY = y * rowHeight + (Math.random() * 10 - 5);
      const bottomY = (y + 1) * rowHeight + (Math.random() * 10 - 5);
      
      const width = rightX - vx;
      const height = bottomY - topY;

      const shade = Math.random() * 15 - 7;
      ctx.fillStyle = `rgba(${128+shade},${128+shade},${128+shade},0.15)`;
      ctx.fillRect(vx, topY, width, height);

      // Subtle edge wear
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
      ctx.strokeRect(vx, topY, width, height);
    }
  }

  const imgData = ctx.getImageData(0, 0, size, size);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const noise = (Math.random() - 0.5) * 15; 
    data[i] = Math.max(0, Math.min(255, data[i] + noise));
    data[i+1] = Math.max(0, Math.min(255, data[i+1] + noise));
    data[i+2] = Math.max(0, Math.min(255, data[i+2] + noise));
  }
  ctx.putImageData(imgData, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

function createGroundTexture() {
  const canvas = document.createElement('canvas');
  const size = 512;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  
  // Chaotic noise/dirt/earth for the outer ground
  ctx.fillStyle = '#605a50';
  ctx.fillRect(0, 0, size, size);
  
  const imgData = ctx.getImageData(0, 0, size, size);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const noise = (Math.random() - 0.5) * 60; 
    const isMoss = Math.random() > 0.95;
    data[i] = isMoss ? 60 : Math.max(0, Math.min(255, 96 + noise));
    data[i+1] = isMoss ? 80 : Math.max(0, Math.min(255, 90 + noise));
    data[i+2] = isMoss ? 60 : Math.max(0, Math.min(255, 80 + noise));
    data[i+3] = 255;
  }
  ctx.putImageData(imgData, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

// Global cached textures so we only generate them once per session
const wallTex = createWallTexture();
const floorTex = createFloorTexture();
const groundTex = createGroundTexture();

// ============================================================================
// Shared Geometries (created once, reused across all instances)
// ============================================================================
const wallGeometryFallback = new RoundedBoxGeometry(1, WALL_HEIGHT, 1, 4, 0.05);
const floorTileGeometry = new RoundedBoxGeometry(1, 0.08, 1, 2, 0.02);
const pedestalGeometry = new THREE.CylinderGeometry(0.22, 0.26, 0.12, 12);
const buttonGeometry = new THREE.CylinderGeometry(0.14, 0.16, 0.08, 10);
const plateGeometry = new THREE.CylinderGeometry(0.3, 0.32, 0.04, 16);
const gateBarGeometry = new THREE.BoxGeometry(0.08, WALL_HEIGHT * 0.85, 0.08);
const gatePillarGeometry = new THREE.BoxGeometry(0.14, WALL_HEIGHT * 0.9, 0.14);
const arrowGeometry = new THREE.ConeGeometry(0.12, 0.22, 4);
const runeGeometry = new THREE.CylinderGeometry(0.18, 0.2, 0.1, 8);
const goalBaseGeometry = new THREE.CylinderGeometry(0.32, 0.36, 0.15, 16);
const goalCrystalGeometry = new THREE.OctahedronGeometry(0.2, 0);
const decoyCrystalGeometry = new THREE.DodecahedronGeometry(0.18, 0);
const startRingGeometry = new THREE.TorusGeometry(0.3, 0.03, 8, 24);

function MazeRenderer3D({
  grid,
  startPos,
  goalPos,
  switches = [],
  gates = [],
  pressurePlates = [],
  oneWayPaths = [],
  movingWalls = [],
  stateChanges = [],
  temporaryPaths = [],
  hiddenPaths = [],
  decoys = [],
  sequenceLocks = [],
  switchActive = false,
  gateOpen = false,
  isFallingWalls = false,
  isBlind = false,
  blindCenterPos = null,
  visibilityRadius = 2.5,
  themeConfig,
}) {
  const goalRef = useRef();
  const decoyRef = useRef();
  const goalLightRef = useRef();

  // ======================================================================
  // Pre-compute O(1) lookup maps for puzzle mechanisms (same logic as old MazeRenderer)
  // ======================================================================
  const {
    switchMap,
    gateMap,
    plateMap,
    oneWayMap,
    movingWallMap,
    stateChangeTriggerMap,
    stateSolidSet,
    stateGhostSet,
    tempPathMap,
    tempTriggerMap,
    hiddenPathMap,
    hiddenTriggerMap,
    sequenceRuneMap,
    decoyMap,
  } = useMemo(() => {
    const sMap = {};
    switches.forEach((s) => { sMap[`${s.x}-${s.y}`] = s; });

    const gMap = {};
    gates.forEach((g) => { gMap[`${g.x}-${g.y}`] = g; });

    const pMap = {};
    pressurePlates.forEach((p) => { pMap[`${p.x}-${p.y}`] = p; });

    const oMap = {};
    oneWayPaths.forEach((o) => { oMap[`${o.x}-${o.y}`] = o; });

    const mwMap = {};
    movingWalls.forEach((m) => { mwMap[`${m.x}-${m.y}`] = m; });

    const scTriggerMap = {};
    const solidSet = new Set();
    const ghostSet = new Set();
    stateChanges.forEach((sc) => {
      scTriggerMap[`${sc.triggerX}-${sc.triggerY}`] = sc;
      const activeList = sc.currentState === 0 ? sc.state0Walls : sc.state1Walls;
      const inactiveList = sc.currentState === 0 ? sc.state1Walls : sc.state0Walls;
      activeList?.forEach((w) => solidSet.add(`${w.x}-${w.y}`));
      inactiveList?.forEach((w) => ghostSet.add(`${w.x}-${w.y}`));
    });

    const tpMap = {};
    const tpTrigMap = {};
    temporaryPaths.forEach((tp) => {
      tpMap[`${tp.x}-${tp.y}`] = tp;
      tpTrigMap[`${tp.triggerX}-${tp.triggerY}`] = tp;
    });

    const hpMap = {};
    const hpTrigMap = {};
    hiddenPaths.forEach((hp) => {
      hpMap[`${hp.x}-${hp.y}`] = hp;
      hpTrigMap[`${hp.triggerX}-${hp.triggerY}`] = hp;
    });

    const seqMap = {};
    sequenceLocks.forEach((seq) => {
      seq.runePositions?.forEach((r, rIndex) => {
        seqMap[`${r.x}-${r.y}`] = {
          lockId: seq.id,
          stepNumber: rIndex + 1,
          totalRunes: seq.runePositions.length,
          isActivated: rIndex < seq.currentStep || seq.isUnlocked,
          isNextTarget: rIndex === seq.currentStep && !seq.isUnlocked,
          isUnlocked: seq.isUnlocked,
        };
      });
    });

    return {
      switchMap: sMap, gateMap: gMap, plateMap: pMap, oneWayMap: oMap,
      movingWallMap: mwMap, stateChangeTriggerMap: scTriggerMap,
      stateSolidSet: solidSet, stateGhostSet: ghostSet,
      tempPathMap: tpMap, tempTriggerMap: tpTrigMap,
      hiddenPathMap: hpMap, hiddenTriggerMap: hpTrigMap,
      sequenceRuneMap: seqMap,
    };
  }, [switches, gates, pressurePlates, oneWayPaths, movingWalls, stateChanges, temporaryPaths, hiddenPaths,
    decoys, sequenceLocks]);

  // ======================================================================
  // Shared materials & procedural textures (memoized, theme-reactive)
  // ======================================================================
  const materials = useMemo(() => {
    const wallColor = themeConfig?.wallColor || 0x3f4e42;
    const wallTopColor = themeConfig?.wallTopColor || 0x4a5c4d;
    const floorColor = themeConfig?.floorColor || 0x1a2118;

    return {
      wall: new THREE.MeshStandardMaterial({
        color: wallColor,
        roughness: themeConfig?.wallRoughness || 0.88,
        metalness: themeConfig?.wallMetalness || 0.05,
        map: wallTex,
        bumpMap: wallTex,
        bumpScale: 0.03,
      }),
      wallTop: new THREE.MeshStandardMaterial({
        color: wallTopColor,
        roughness: (themeConfig?.wallRoughness || 0.88) - 0.05,
        metalness: (themeConfig?.wallMetalness || 0.05) + 0.02,
        map: wallTex,
        bumpMap: wallTex,
        bumpScale: 0.03,
      }),
      floor: new THREE.MeshStandardMaterial({
        color: floorColor,
        roughness: themeConfig?.floorRoughness || 0.92,
        metalness: themeConfig?.floorMetalness || 0.02,
        map: floorTex,
        bumpMap: floorTex,
        bumpScale: 0.04,
      }),
      outerGround: new THREE.MeshStandardMaterial({
        color: floorColor, // keep matching base color but texture provides noise
        roughness: 0.98,
        metalness: 0.01,
        map: groundTex,
        bumpMap: groundTex,
        bumpScale: 0.08,
      }),
      ghostWall: new THREE.MeshStandardMaterial({
        color: PUZZLE_COLORS.stateWallGhost,
        roughness: 0.9,
        metalness: 0.05,
        transparent: true,
        opacity: 0.25,
      }),
      switchInactive: new THREE.MeshStandardMaterial({
        color: PUZZLE_COLORS.switchInactive,
        roughness: 0.7,
        metalness: 0.15,
      }),
      switchActive: new THREE.MeshStandardMaterial({
        color: PUZZLE_COLORS.switchActive,
        roughness: 0.5,
        metalness: 0.2,
        emissive: PUZZLE_COLORS.switchActive,
        emissiveIntensity: 0.3,
      }),
      gateSealed: new THREE.MeshStandardMaterial({
        color: PUZZLE_COLORS.gateSealed,
        roughness: 0.6,
        metalness: 0.3,
      }),
      gateOpen: new THREE.MeshStandardMaterial({
        color: PUZZLE_COLORS.gateOpen,
        roughness: 0.8,
        metalness: 0.1,
        transparent: true,
        opacity: 0.3,
      }),
      pressurePlate: new THREE.MeshStandardMaterial({
        color: PUZZLE_COLORS.pressurePlateInactive,
        roughness: 0.65,
        metalness: 0.2,
      }),
      pressurePlateActive: new THREE.MeshStandardMaterial({
        color: PUZZLE_COLORS.pressurePlateActive,
        roughness: 0.5,
        metalness: 0.25,
        emissive: PUZZLE_COLORS.pressurePlateActive,
        emissiveIntensity: 0.2,
      }),
      oneWay: new THREE.MeshStandardMaterial({
        color: PUZZLE_COLORS.oneWayArrow,
        roughness: 0.6,
        metalness: 0.15,
        emissive: PUZZLE_COLORS.oneWayArrow,
        emissiveIntensity: 0.1,
      }),
      stateChangeTrigger: new THREE.MeshStandardMaterial({
        color: PUZZLE_COLORS.stateChangeTrigger,
        roughness: 0.55,
        metalness: 0.2,
        emissive: PUZZLE_COLORS.stateChangeTrigger,
        emissiveIntensity: 0.15,
      }),
      stateChangeTriggerActive: new THREE.MeshStandardMaterial({
        color: PUZZLE_COLORS.stateChangeTriggerActive,
        roughness: 0.45,
        metalness: 0.25,
        emissive: PUZZLE_COLORS.stateChangeTriggerActive,
        emissiveIntensity: 0.35,
      }),
      stateWallSolid: new THREE.MeshStandardMaterial({
        color: PUZZLE_COLORS.stateWallSolid,
        roughness: 0.75,
        metalness: 0.1,
        emissive: PUZZLE_COLORS.stateWallSolid,
        emissiveIntensity: 0.08,
      }),
      tempActive: new THREE.MeshStandardMaterial({
        color: PUZZLE_COLORS.tempPathActive,
        roughness: 0.6,
        metalness: 0.1,
        emissive: PUZZLE_COLORS.tempPathActive,
        emissiveIntensity: 0.15,
      }),
      tempExpired: new THREE.MeshStandardMaterial({
        color: PUZZLE_COLORS.tempPathExpired,
        roughness: 0.85,
        metalness: 0.05,
        transparent: true,
        opacity: 0.5,
      }),
      tempTrigger: new THREE.MeshStandardMaterial({
        color: PUZZLE_COLORS.tempTrigger,
        roughness: 0.6,
        metalness: 0.15,
        emissive: PUZZLE_COLORS.tempTrigger,
        emissiveIntensity: 0.15,
      }),
      hiddenTrigger: new THREE.MeshStandardMaterial({
        color: PUZZLE_COLORS.hiddenTrigger,
        roughness: 0.55,
        metalness: 0.15,
        emissive: PUZZLE_COLORS.hiddenTrigger,
        emissiveIntensity: 0.15,
      }),
      hiddenRevealed: new THREE.MeshStandardMaterial({
        color: PUZZLE_COLORS.hiddenRevealed,
        roughness: 0.7,
        metalness: 0.1,
        emissive: PUZZLE_COLORS.hiddenRevealed,
        emissiveIntensity: 0.1,
      }),
      sequenceInactive: new THREE.MeshStandardMaterial({
        color: PUZZLE_COLORS.sequenceInactive,
        roughness: 0.6,
        metalness: 0.15,
      }),
      sequenceActive: new THREE.MeshStandardMaterial({
        color: PUZZLE_COLORS.sequenceActive,
        roughness: 0.5,
        metalness: 0.2,
        emissive: PUZZLE_COLORS.sequenceActive,
        emissiveIntensity: 0.25,
      }),
      sequenceTarget: new THREE.MeshStandardMaterial({
        color: PUZZLE_COLORS.sequenceTarget,
        roughness: 0.45,
        metalness: 0.2,
        emissive: PUZZLE_COLORS.sequenceTarget,
        emissiveIntensity: 0.35,
      }),
      startMarker: new THREE.MeshStandardMaterial({
        color: PUZZLE_COLORS.startMarker,
        roughness: 0.6,
        metalness: 0.1,
        emissive: PUZZLE_COLORS.startMarker,
        emissiveIntensity: 0.1,
      }),
      goalBase: new THREE.MeshStandardMaterial({
        color: 0x8b7530,
        roughness: 0.5,
        metalness: 0.25,
      }),
      goalCrystal: new THREE.MeshStandardMaterial({
        color: PUZZLE_COLORS.goalCrystal,
        roughness: 0.25,
        metalness: 0.4,
        emissive: PUZZLE_COLORS.goalCrystal,
        emissiveIntensity: 0.4,
      }),
    };
  }, [themeConfig]);

  // ======================================================================
  // Goal animation (subtle pulse + rotation)
  // ======================================================================
  useFrame((_, delta) => {
    if (goalRef.current) {
      goalRef.current.rotation.y += delta * 0.5;
      const pulse = 1 + Math.sin(performance.now() * 0.002) * 0.06;
      goalRef.current.scale.setScalar(pulse);
    }
    if (goalLightRef.current) {
      const lightPulse = (themeConfig?.goalLightIntensity || 1.0) + Math.sin(performance.now() * 0.0015) * 0.2;
      goalLightRef.current.intensity = lightPulse;
    }
  });

  // ======================================================================
  // Build maze elements from grid
  // ======================================================================
  if (!grid || !grid.length || !grid[0]) return null;

  const width = grid[0].length;
  const height = grid.length;

  // Collect cells into categories for rendering
  const wallCells = [];
  const floorCells = [];
  const stateWallSolidCells = [];
  const stateWallGhostCells = [];

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const cellKey = `${x}-${y}`;
      const cellType = grid[y][x];

      const currentGate = gateMap[cellKey];
      const isGate = Boolean(currentGate);

      const currentMovingWall = movingWallMap[cellKey];
      const isMovingWall = Boolean(currentMovingWall);
      const movingWallRetracted = currentMovingWall?.isRetracted ?? false;

      const currentHiddenPath = hiddenPathMap[cellKey];
      const isHiddenPath = Boolean(currentHiddenPath);
      const isHiddenRevealed = currentHiddenPath?.isRevealed ?? false;

      const isStateWallSolid = stateSolidSet.has(cellKey);
      const isStateWallGhost = stateGhostSet.has(cellKey);

      const isWall =
        (cellType === 1 || (isMovingWall && !movingWallRetracted) || isStateWallSolid) &&
        !isGate &&
        !(isHiddenPath && isHiddenRevealed);

      if (isWall) {
        if (isStateWallSolid) {
          stateWallSolidCells.push({ x, y });
        } else {
          wallCells.push({ x, y });
        }
      } else {
        floorCells.push({ x, y });
      }

      if (isStateWallGhost) {
        stateWallGhostCells.push({ x, y });
      }
    }
  }

  // ======================================================================
  // Greedy Meshing Algorithm for Wall Segments
  // ======================================================================
  const { wallSegments, stateSolidSegments, scatterItems } = useMemo(() => {
    const buildSegments = (cells) => {
      const segments = [];
      if (!cells.length) return segments;
      const gridW = Array(height).fill(false).map(() => Array(width).fill(false));
      cells.forEach(w => { gridW[w.y][w.x] = true; });

      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          if (gridW[y][x]) {
            let w = 1;
            while (x + w < width && gridW[y][x + w]) { w++; }
            let h = 1;
            let canExpand = true;
            while (y + h < height && canExpand) {
              for (let i = 0; i < w; i++) {
                if (!gridW[y + h][x + i]) { canExpand = false; break; }
              }
              if (canExpand) h++;
            }
            for (let i = 0; i < w; i++) {
              for (let j = 0; j < h; j++) {
                gridW[y + j][x + i] = false;
              }
            }
            segments.push({
              cx: x + (w - 1) / 2, // center X
              cy: y + (h - 1) / 2, // center Z
              w: w, 
              h: h 
            });
          }
        }
      }
      return segments;
    };

    const scatter = [];
    const scatterCount = 80; // Fewer, larger clusters
    for(let i=0; i<scatterCount; i++) {
       const rx = (getRand(i, 1, 1) - 0.5) * width * 6 + width/2;
       const rz = (getRand(i, 2, 2) - 0.5) * height * 6 + height/2;
       
       // keep clear of the immediate playable grid
       if (rx > -4 && rx < width + 3 && rz > -4 && rz < height + 3) continue;
       
       const typeRand = getRand(i, 5, 5);
       let type = 'rock';
       let hScale = 1;
       
       if (typeRand > 0.85) {
         type = 'arch';
         hScale = 2.5 + getRand(i, 6, 6) * 2;
       } else if (typeRand > 0.5) {
         type = 'pillar';
         hScale = 2 + getRand(i, 6, 6) * 2; // Tall towering pillars
       }

       scatter.push({
         x: rx,
         z: rz,
         scale: 0.6 + getRand(i, 3, 3) * 1.5,
         hScale: hScale,
         rotY: getRand(i, 4, 4) * Math.PI * 2,
         type: type
       });
    }

    return {
      wallSegments: buildSegments(wallCells),
      stateSolidSegments: buildSegments(stateWallSolidCells),
      scatterItems: scatter
    };
  }, [width, height, wallCells, stateWallSolidCells]);

  // Memoize geometry for specific segment sizes with correct UV scaling
  const segmentGeometries = useMemo(() => {
    const geos = {};
    const allSegs = [...wallSegments, ...stateSolidSegments];
    allSegs.forEach(seg => {
      const key = `${seg.w}x${seg.h}`;
      if (!geos[key]) {
        const geom = new RoundedBoxGeometry(seg.w, WALL_HEIGHT, seg.h, 4, 0.05);
        
        // Scale UVs so the texture repeats accurately instead of stretching
        const pos = geom.attributes.position;
        const uv = geom.attributes.uv;
        const norm = geom.attributes.normal;
        for (let i = 0; i < uv.count; i++) {
          const nx = Math.abs(norm.getX(i));
          const ny = Math.abs(norm.getY(i));
          const nz = Math.abs(norm.getZ(i));
          
          if (nx > 0.5) {
            // Side faces: scale U by depth (h)
            uv.setX(i, uv.getX(i) * seg.h);
          } else if (nz > 0.5) {
            // Front/back faces: scale U by width (w)
            uv.setX(i, uv.getX(i) * seg.w);
          } else if (ny > 0.5) {
            // Top/bottom faces: scale U by w, V by h
            uv.setX(i, uv.getX(i) * seg.w);
            uv.setY(i, uv.getY(i) * seg.h);
          }
        }
        geom.attributes.uv.needsUpdate = true;
        geos[key] = geom;
      }
    });
    return geos;
  }, [wallSegments, stateSolidSegments]);

  // ======================================================================
  // Calculate fog-of-war visibility for blind challenge
  // ======================================================================
  const getBlindOpacity = (x, y) => {
    if (!isBlind || !blindCenterPos) return 1;
    const dist = Math.hypot(x - blindCenterPos.x, y - blindCenterPos.y);
    if (dist <= visibilityRadius) return 1;
    return Math.max(0.05, 1 - (dist - visibilityRadius) * 0.3);
  };

  // One-way direction to rotation mapping
  const oneWayRotation = (dir) => {
    switch (dir) {
      case 0: return 0;           // UP → pointing -Z
      case 1: return Math.PI;     // DOWN → pointing +Z
      case 2: return Math.PI / 2; // LEFT → pointing -X
      case 3: return -Math.PI / 2; // RIGHT → pointing +X
      default: return 0;
    }
  };

  return (
    <group>
      {/* ================================================================
          DECOYS
          ================================================================ */}
      {decoys.map((dc, i) => (
        <group key={`decoy-${i}`} position={[dc.x, 0, dc.y]}>
          <mesh geometry={goalBaseGeometry} material={materials.decoyBase} position={[0, 0.075, 0]} castShadow />
          <mesh geometry={decoyCrystalGeometry} material={materials.decoyCrystal} position={[0, 0.45, 0]} castShadow />
          <pointLight color={0x8e44ad} intensity={0.5} distance={4} decay={2} position={[0, 0.6, 0]} />
        </group>
      ))}

      {/* ================================================================
          ENVIRONMENTAL OUTER GROUND
          ================================================================ */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[(width - 1) / 2, -0.06, (height - 1) / 2]}
        receiveShadow
      >
        <planeGeometry args={[width * 15, height * 15]}>
          <meshStandardMaterial attach="material" />
        </planeGeometry>
        <meshStandardMaterial
          color={themeConfig?.floorColor || 0x2d362f}
          roughness={0.98}
          metalness={0.01}
          map={groundTex}
          map-repeat={[width * 15, height * 15]}
          bumpMap={groundTex}
          bumpMap-repeat={[width * 15, height * 15]}
          bumpScale={0.08}
        />
      </mesh>

      {/* ================================================================
          PLAYABLE MAZE FLOOR
          ================================================================ */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[(width - 1) / 2, -0.01, (height - 1) / 2]}
        receiveShadow
      >
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial
          color={themeConfig?.floorColor || 0x2d362f}
          roughness={themeConfig?.floorRoughness || 0.92}
          metalness={themeConfig?.floorMetalness || 0.02}
          map={floorTex}
          map-repeat={[width, height]}
          bumpMap={floorTex}
          bumpMap-repeat={[width, height]}
          bumpScale={0.04}
        />
      </mesh>

      {/* ================================================================
          WALL SILHOUETTE DEBRIS (Heavy ruined capstones)
          ================================================================ */}
      {wallSegments.map((seg, i) => {
        // Place large ruined capstones sparsely
        if (getRand(seg.cx, seg.cy, 7) > 0.75) {
          const capLength = Math.min(seg.w, seg.h) === 1 ? Math.max(seg.w, seg.h) * 0.4 : 1.5;
          const isHorizontal = seg.w > seg.h;
          const rx = seg.cx + (getRand(seg.cx, i, 8) - 0.5) * (seg.w - capLength);
          const rz = seg.cy + (getRand(seg.cx, i, 9) - 0.5) * (seg.h - capLength);
          
          return (
            <mesh
              key={`cap-${i}`}
              geometry={floorTileGeometry}
              material={materials.wallTop}
              position={[rx, WALL_HEIGHT + 0.05, rz]}
              rotation={[0, (Math.random() * 0.1 - 0.05), 0]}
              scale={[isHorizontal ? capLength : 0.9, 0.15, isHorizontal ? 0.9 : capLength]}
              castShadow
              receiveShadow
            />
          );
        }
        return null;
      })}

      {/* ================================================================
          ENVIRONMENT SCATTER (Tall Pillars, Arches, Ground Ruins)
          ================================================================ */}
      {scatterItems.map((item, i) => {
        return (
          <group key={`scatter-${i}`} position={[item.x, 0, item.z]}>
            {/* Main ruined pillar or block */}
            <mesh
              geometry={floorTileGeometry}
              material={materials.wall}
              position={[0, (item.scale * item.hScale) / 2, 0]}
              rotation={[0, item.rotY, 0]}
              scale={[item.scale, item.scale * item.hScale, item.scale]}
              castShadow
              receiveShadow
            />
            {/* Optional Arch Top */}
            {item.type === 'arch' && (
              <mesh
                geometry={floorTileGeometry}
                material={materials.wall}
                position={[item.scale * 1.5, item.scale * item.hScale, 0]}
                rotation={[0, item.rotY, 0]}
                scale={[item.scale * 3, item.scale * 0.5, item.scale]}
                castShadow
                receiveShadow
              />
            )}
            {/* Optional Second Pillar for Arch */}
            {item.type === 'arch' && (
              <mesh
                geometry={floorTileGeometry}
                material={materials.wall}
                position={[item.scale * 3, (item.scale * item.hScale) / 2, 0]}
                rotation={[0, item.rotY, 0]}
                scale={[item.scale, item.scale * item.hScale, item.scale]}
                castShadow
                receiveShadow
              />
            )}
            {/* Ground slab beneath it */}
            <mesh
              geometry={floorTileGeometry}
              material={materials.outerGround}
              position={[0.3, 0.05, 0.2]}
              rotation={[0, item.rotY + 0.4, 0]}
              scale={[item.scale * 2.5, 0.1, item.scale * 2.2]}
              receiveShadow
            />
            {/* Side rubble */}
            <mesh
              geometry={floorTileGeometry}
              material={materials.wall}
              position={[-0.4 * item.scale, 0.2, 0.5 * item.scale]}
              rotation={[0.2, item.rotY - 0.5, 0.1]}
              scale={[item.scale * 0.6, item.scale * 0.4, item.scale * 0.5]}
              castShadow
              receiveShadow
            />
          </group>
        );
      })}

      {/* ================================================================
          WALLS — Greedy Meshed Segments
          ================================================================ */}
      {wallSegments.map((seg, i) => {
        const ry = (getRand(seg.cx, seg.cy, 4) - 0.5) * 0.02; // very subtle
        return (
          <mesh
            key={`wseg-${i}`}
            geometry={segmentGeometries[`${seg.w}x${seg.h}`] || wallGeometryFallback}
            material={materials.wall}
            position={[seg.cx, WALL_Y, seg.cy]}
            rotation={[0, ry, 0]}
            castShadow
            receiveShadow
          />
        );
      })}

      {/* State-Change Solid Walls */}
      {stateSolidSegments.map((seg, i) => (
        <mesh
          key={`swseg-${i}`}
          geometry={segmentGeometries[`${seg.w}x${seg.h}`] || wallGeometryFallback}
          material={materials.stateWallSolid}
          position={[seg.cx, WALL_Y, seg.cy]}
          castShadow
          receiveShadow
        />
      ))}

      {/* State-Change Ghost Walls */}
      {stateWallGhostCells.map(({ x, y }) => (
        <mesh
          key={`gw-${x}-${y}`}
          geometry={wallGeometryFallback}
          material={materials.ghostWall}
          position={[x, WALL_Y * 0.5, y]}
        />
      ))}

      {/* ================================================================
          START MARKER — Glowing floor ring
          ================================================================ */}
      {startPos && (
        <mesh
          geometry={startRingGeometry}
          material={materials.startMarker}
          position={[startPos.x, 0.06, startPos.y]}
          rotation={[-Math.PI / 2, 0, 0]}
        />
      )}

      {/* ================================================================
          GOAL — 3D crystal obelisk with amber light
          ================================================================ */}
      {goalPos && (
        <group position={[goalPos.x, 0, goalPos.y]}>
          {/* Base pedestal */}
          <mesh
            geometry={goalBaseGeometry}
            material={materials.goalBase}
            position={[0, 0.075, 0]}
            castShadow
          />
          {/* Floating crystal */}
          <group ref={goalRef}>
            <mesh
              geometry={goalCrystalGeometry}
              material={materials.goalCrystal}
              position={[0, 0.5, 0]}
              castShadow
            />
          </group>
          {/* Goal amber light */}
          <pointLight
            ref={goalLightRef}
            color={themeConfig?.goalLightColor || 0xc89f65}
            intensity={themeConfig?.goalLightIntensity || 1.0}
            distance={themeConfig?.goalLightDistance || 5}
            decay={2}
            position={[0, 0.6, 0]}
          />
        </group>
      )}

      {/* ================================================================
          SWITCHES — Physical button mechanism on floor
          ================================================================ */}
      {switches.map((sw, i) => {
        const isActive = sw.isActive;
        return (
          <group key={`switch-${i}`} position={[sw.x, 0, sw.y]}>
            <mesh
              geometry={pedestalGeometry}
              material={isActive ? materials.switchActive : materials.switchInactive}
              position={[0, 0.06, 0]}
              castShadow
            />
            <mesh
              geometry={buttonGeometry}
              material={isActive ? materials.switchActive : materials.switchInactive}
              position={[0, isActive ? 0.1 : 0.14, 0]}
              castShadow
            />
            {isActive && (
              <pointLight
                color={PUZZLE_COLORS.switchActive}
                intensity={0.5}
                distance={2.5}
                decay={2}
                position={[0, 0.3, 0]}
              />
            )}
          </group>
        );
      })}

      {/* ================================================================
          GATES — Physical vertical barrier bars
          ================================================================ */}
      {gates.map((g, i) => {
        const isOpen = g.isOpen;
        const barY = isOpen ? -WALL_HEIGHT * 0.4 : WALL_HEIGHT * 0.425;
        const mat = isOpen ? materials.gateOpen : materials.gateSealed;
        return (
          <group key={`gate-${i}`} position={[g.x, 0, g.y]}>
            {/* Left pillar */}
            <mesh geometry={gatePillarGeometry} material={mat} position={[-0.35, WALL_HEIGHT * 0.45, 0]} castShadow />
            {/* Right pillar */}
            <mesh geometry={gatePillarGeometry} material={mat} position={[0.35, WALL_HEIGHT * 0.45, 0]} castShadow />
            {/* Bar 1 */}
            <mesh geometry={gateBarGeometry} material={mat} position={[-0.12, barY, 0]} castShadow />
            {/* Bar 2 */}
            <mesh geometry={gateBarGeometry} material={mat} position={[0.12, barY, 0]} castShadow />
          </group>
        );
      })}

      {/* ================================================================
          PRESSURE PLATES — Flat disc on floor
          ================================================================ */}
      {pressurePlates.map((pp, i) => {
        const isPressed = pp.isPressed;
        return (
          <group key={`plate-${i}`} position={[pp.x, 0, pp.y]}>
            <mesh
              geometry={plateGeometry}
              material={isPressed ? materials.pressurePlateActive : materials.pressurePlate}
              position={[0, isPressed ? 0.01 : 0.04, 0]}
              receiveShadow
            />
            {isPressed && (
              <pointLight color={PUZZLE_COLORS.pressurePlateActive} intensity={0.4} distance={2} decay={2} position={[0, 0.2, 0]} />
            )}
          </group>
        );
      })}

      {/* ================================================================
          ONE-WAY PATHS — Directional arrow on floor
          ================================================================ */}
      {oneWayPaths.map((ow, i) => (
        <mesh
          key={`oneway-${i}`}
          geometry={arrowGeometry}
          material={materials.oneWay}
          position={[ow.x, 0.12, ow.y]}
          rotation={[0, oneWayRotation(ow.allowedDirection), -Math.PI / 2]}
        />
      ))}

      {/* ================================================================
          STATE-CHANGE TRIGGERS — Floor pedestal with glyph
          ================================================================ */}
      {Object.entries(stateChangeTriggerMap).map(([key, sc]) => {
        const isActive = sc.currentState === 1;
        return (
          <group key={`sctrig-${key}`} position={[sc.triggerX, 0, sc.triggerY]}>
            <mesh
              geometry={pedestalGeometry}
              material={isActive ? materials.stateChangeTriggerActive : materials.stateChangeTrigger}
              position={[0, 0.06, 0]}
              castShadow
            />
            {isActive && (
              <pointLight color={PUZZLE_COLORS.stateChangeTriggerActive} intensity={0.5} distance={2.5} decay={2} position={[0, 0.3, 0]} />
            )}
          </group>
        );
      })}

      {/* ================================================================
          TEMPORARY PATHS — Floor tile with visual state
          ================================================================ */}
      {Object.entries(tempPathMap).map(([key, tp]) => (
        <mesh
          key={`temp-${key}`}
          geometry={floorTileGeometry}
          material={tp.isActive ? materials.tempActive : materials.tempExpired}
          position={[tp.x, tp.isActive ? 0.02 : -0.02, tp.y]}
          receiveShadow
        />
      ))}

      {/* Temporary Path Triggers */}
      {Object.entries(tempTriggerMap).map(([key, tp]) => (
        <group key={`temptrig-${key}`} position={[tp.triggerX, 0, tp.triggerY]}>
          <mesh
            geometry={pedestalGeometry}
            material={materials.tempTrigger}
            position={[0, 0.06, 0]}
            castShadow
          />
        </group>
      ))}

      {/* ================================================================
          HIDDEN PATH TRIGGERS & REVEALED PASSAGES
          ================================================================ */}
      {Object.entries(hiddenTriggerMap).map(([key, hp]) => (
        <group key={`hidtrig-${key}`} position={[hp.triggerX, 0, hp.triggerY]}>
          <mesh
            geometry={pedestalGeometry}
            material={materials.hiddenTrigger}
            position={[0, 0.06, 0]}
            castShadow
          />
        </group>
      ))}

      {Object.entries(hiddenPathMap).map(([key, hp]) => {
        if (!hp.isRevealed) return null;
        return (
          <mesh
            key={`hidrev-${key}`}
            geometry={floorTileGeometry}
            material={materials.hiddenRevealed}
            position={[hp.x, 0.02, hp.y]}
            receiveShadow
          />
        );
      })}

      {/* ================================================================
          SEQUENCE LOCK RUNES — Floor pedestals with step numbers
          ================================================================ */}
      {Object.entries(sequenceRuneMap).map(([key, rune]) => {
        let mat = materials.sequenceInactive;
        if (rune.isActivated) mat = materials.sequenceActive;
        else if (rune.isNextTarget) mat = materials.sequenceTarget;

        const [x, y] = key.split('-').map(Number);
        return (
          <group key={`seq-${key}`} position={[x, 0, y]}>
            <mesh
              geometry={runeGeometry}
              material={mat}
              position={[0, 0.05, 0]}
              castShadow
            />
            {rune.isNextTarget && (
              <pointLight color={PUZZLE_COLORS.sequenceTarget} intensity={0.5} distance={2} decay={2} position={[0, 0.3, 0]} />
            )}
            {rune.isActivated && (
              <pointLight color={PUZZLE_COLORS.sequenceActive} intensity={0.3} distance={1.5} decay={2} position={[0, 0.25, 0]} />
            )}
          </group>
        );
      })}
    </group>
  );
}

// Custom comparison to prevent re-rendering massive 3D scene on every player move
function arePropsEqual(prev, next) {
  // If blind mode visibility center changed, we must re-render to update opacities
  if (prev.isBlind !== next.isBlind) return false;
  if (next.isBlind) {
    if (prev.blindCenterPos?.x !== next.blindCenterPos?.x || prev.blindCenterPos?.y !== next.blindCenterPos?.y) {
      return false;
    }
  }

  // Fast shallow checks
  if (
    prev.grid !== next.grid ||
    prev.startPos !== next.startPos ||
    prev.goalPos !== next.goalPos ||
    prev.switchActive !== next.switchActive ||
    prev.gateOpen !== next.gateOpen ||
    prev.isFallingWalls !== next.isFallingWalls ||
    prev.themeConfig !== next.themeConfig
  ) {
    return false;
  }

  // We must deep compare arrays because WASM might return a new array reference every move,
  // but the actual mechanism states might be identical.
  const arrayProps = ['switches', 'gates', 'pressurePlates', 'oneWayPaths', 'movingWalls', 'stateChanges', 'temporaryPaths', 'hiddenPaths', 'sequenceLocks', 'decoys'];
  for (const key of arrayProps) {
    if (prev[key].length !== next[key].length) return false;
    for (let i = 0; i < prev[key].length; i++) {
      const a = prev[key][i];
      const b = next[key][i];
      if (
        a.x !== b.x ||
        a.y !== b.y ||
        a.isActive !== b.isActive ||
        a.isOpen !== b.isOpen ||
        a.isHidden !== b.isHidden ||
        a.isRevealed !== b.isRevealed ||
        a.state !== b.state ||
        a.isActivated !== b.isActivated ||
        a.isNextTarget !== b.isNextTarget
      ) {
        return false;
      }
    }
  }

  return true;
}

export default React.memo(MazeRenderer3D, arePropsEqual);
