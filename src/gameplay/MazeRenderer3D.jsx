/**
 * MazeRenderer3D.jsx — SmartMaze 3D Architectural Labyrinth Renderer (Redesigned)
 *
 * Transforms the logical 2D grid into an atmospheric ancient settlement.
 */

import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Instances, Instance } from '@react-three/drei';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { PUZZLE_COLORS } from './themeConfig3D';
import CollapsingWall from './CollapsingWall';

const WALL_HEIGHT = 1.2;
const FLOOR_Y = 0;
const WALL_Y = WALL_HEIGHT / 2;

const getRand = (x, y, seed) => ((Math.sin(x * 12.9898 + y * 78.233 + seed) * 43758.5453) % 1);

// ============================================================================
// Procedural Textures
// ============================================================================
function createWallTexture() {
  const canvas = document.createElement('canvas');
  const size = 512;
  canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext('2d');
  
  ctx.fillStyle = '#8a8a8a'; // Lighter base for visible stone
  ctx.fillRect(0, 0, size, size);
  
  const rows = 4;
  const rowHeight = size / rows;
  for (let y = 0; y < rows; y++) {
    const cols = (Math.random() > 0.5 ? 2 : 3);
    const colWidth = size / cols;
    const offset = (y % 2) * (colWidth * 0.4);
    for (let x = -1; x < cols + 1; x++) {
      const vx = x * colWidth + offset + (Math.random() * 10 - 5);
      const rightX = vx + colWidth + (Math.random() * 10 - 5);
      const topY = y * rowHeight;
      const width = rightX - vx;
      
      const shade = Math.random() * 40 - 20;
      ctx.fillStyle = `rgba(${128+shade},${128+shade},${120+shade},0.3)`;
      ctx.fillRect(vx, topY, width, rowHeight);
      
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#333333';
      ctx.strokeRect(vx, topY, width, rowHeight);
    }
  }
  
  const imgData = ctx.getImageData(0, 0, size, size);
  for (let i = 0; i < imgData.data.length; i += 4) {
    const noise = (Math.random() - 0.5) * 30;
    imgData.data[i] = Math.max(0, Math.min(255, imgData.data[i] + noise));
    imgData.data[i+1] = Math.max(0, Math.min(255, imgData.data[i+1] + noise));
    imgData.data[i+2] = Math.max(0, Math.min(255, imgData.data[i+2] + noise));
  }
  ctx.putImageData(imgData, 0, 0);
  
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createFloorTexture() {
  const canvas = document.createElement('canvas');
  const size = 512;
  canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext('2d');
  
  ctx.fillStyle = '#4a453f'; // Warm dark earth/stone
  ctx.fillRect(0, 0, size, size);
  
  const imgData = ctx.getImageData(0, 0, size, size);
  for (let i = 0; i < imgData.data.length; i += 4) {
    const noise = (Math.random() - 0.5) * 20;
    imgData.data[i] = Math.max(0, Math.min(255, imgData.data[i] + noise));
    imgData.data[i+1] = Math.max(0, Math.min(255, imgData.data[i+1] + noise));
    imgData.data[i+2] = Math.max(0, Math.min(255, imgData.data[i+2] + noise));
  }
  ctx.putImageData(imgData, 0, 0);
  
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

const wallTex = createWallTexture();
const floorTex = createFloorTexture();

// ============================================================================
// Shared Geometries
// ============================================================================
const largeStoneGeom = new RoundedBoxGeometry(1.0, 0.4, 1.0, 2, 0.02);
const brokenStoneGeom = new RoundedBoxGeometry(0.9, 0.35, 0.9, 3, 0.06);
const lowStoneGeom = new RoundedBoxGeometry(1.0, 0.3, 1.0, 2, 0.03);

const pillarGeom = new THREE.CylinderGeometry(0.35, 0.4, WALL_HEIGHT * 1.5, 7);
const archTopGeom = new RoundedBoxGeometry(1.2, 0.3, 0.6, 3, 0.05);
const houseRoofGeom = new THREE.ConeGeometry(0.7, 0.5, 4);

const floorSlabGeom = new RoundedBoxGeometry(0.96, 0.08, 0.96, 2, 0.02);

const pedestalGeometry = new THREE.CylinderGeometry(0.22, 0.26, 0.12, 12);
const buttonGeometry = new THREE.CylinderGeometry(0.14, 0.16, 0.08, 10);
const mechanismAGeometry = new THREE.CylinderGeometry(0.3, 0.35, 0.1, 16); // Rotating disk
const mechanismBGeometry = new THREE.BoxGeometry(0.3, 0.4, 0.2); // Lever base
const leverGeometry = new THREE.CylinderGeometry(0.04, 0.04, 0.6, 8); // Lever handle
const plateGeometry = new THREE.CylinderGeometry(0.3, 0.32, 0.04, 16);
const gatePillarGeometry = new THREE.BoxGeometry(0.2, WALL_HEIGHT * 1.2, 0.2);
const gateDoorGeometry = new THREE.BoxGeometry(0.8, WALL_HEIGHT * 1.1, 0.1);
const bridgeGeometry = new THREE.BoxGeometry(1.0, 0.2, 1.0); // Bridge block
const arrowGeometry = new THREE.ConeGeometry(0.12, 0.22, 4);
const runePillarGeometry = new THREE.BoxGeometry(0.4, WALL_HEIGHT * 0.8, 0.3); // Carved standing stone
const goalBaseGeometry = new THREE.CylinderGeometry(0.4, 0.45, 0.2, 8);
const goalCrystalGeometry = new THREE.OctahedronGeometry(0.25, 0);
const decoyCrystalGeometry = new THREE.DodecahedronGeometry(0.18, 0);
const startRingGeometry = new THREE.TorusGeometry(0.3, 0.03, 8, 24);

function MazeRenderer3D({
  grid, startPos, goalPos, switches = [], gates = [], pressurePlates = [], oneWayPaths = [],
  movingWalls = [], stateChanges = [], temporaryPaths = [], hiddenPaths = [], decoys = [],
  sequenceLocks = [], commitmentZones = [], routeSegments = [], mirrorZones = [], switchActive = false, gateOpen = false, isFallingWalls = false,
  isBlind = false, visibleSet = new Set(), blindCenterPos = null, visibilityRadius = 2.5, themeConfig,
}) {
  const goalRef = useRef();
  const goalLightRef = useRef();

  const width = grid && grid.length > 0 && grid[0] ? grid[0].length : 0;
  const height = grid ? grid.length : 0;

  // ======================================================================
  // Pre-compute Maps
  // ======================================================================
  const { gateMap, movingWallMap, hiddenPathMap, stateSolidSet, stateGhostSet, sequenceRuneMap, mirrorZoneMap } = useMemo(() => {
    const gMap = {}; gates.forEach(g => gMap[`${g.x}-${g.y}`] = g);
    const mwMap = {}; movingWalls.forEach(m => mwMap[`${m.x}-${m.y}`] = m);
    const hpMap = {}; hiddenPaths.forEach(hp => hpMap[`${hp.x}-${hp.y}`] = hp);
    const solidSet = new Set(); const ghostSet = new Set();
    stateChanges.forEach(sc => {
      const activeList = sc.currentState === 0 ? sc.state0Walls : sc.state1Walls;
      const inactiveList = sc.currentState === 0 ? sc.state1Walls : sc.state0Walls;
      activeList?.forEach(w => solidSet.add(`${w.x}-${w.y}`));
      inactiveList?.forEach(w => ghostSet.add(`${w.x}-${w.y}`));
    });

    const seqMap = {};
    sequenceLocks.forEach(seq => {
      seq.runePositions?.forEach((r, idx) => {
        seqMap[`${r.x}-${r.y}`] = { isActivated: idx < seq.currentStep || seq.isUnlocked, isNextTarget: idx === seq.currentStep && !seq.isUnlocked };
      });
    });

    const mzMap = {};
    mirrorZones.forEach(z => {
      for (let x = z.minX; x <= z.maxX; x++) {
        for (let y = z.minY; y <= z.maxY; y++) {
          mzMap[`${x}-${y}`] = z;
        }
      }
    });

    return { gateMap: gMap, movingWallMap: mwMap, hiddenPathMap: hpMap, stateSolidSet: solidSet, stateGhostSet: ghostSet, sequenceRuneMap: seqMap, mirrorZoneMap: mzMap };
  }, [gates, movingWalls, stateChanges, hiddenPaths, sequenceLocks, commitmentZones, mirrorZones]);

  // ======================================================================
  // Materials
  // ======================================================================
  const materials = useMemo(() => {
    return {
      wall: new THREE.MeshStandardMaterial({ color: 0x5c6356, roughness: 0.9, metalness: 0.05, map: wallTex, bumpMap: wallTex, bumpScale: 0.04 }),
      brokenWall: new THREE.MeshStandardMaterial({ color: 0x4a5448, roughness: 0.95, metalness: 0.02, map: wallTex, bumpMap: wallTex, bumpScale: 0.05 }),
      pillar: new THREE.MeshStandardMaterial({ color: 0x3d453b, roughness: 0.8, metalness: 0.1, map: wallTex, bumpMap: wallTex, bumpScale: 0.03 }),
      floorSlab: new THREE.MeshStandardMaterial({ color: 0x38332d, roughness: 0.9, metalness: 0.02, map: floorTex, bumpMap: floorTex, bumpScale: 0.02 }),
      mirrorFloorFull: new THREE.MeshStandardMaterial({ color: 0x4a4338, roughness: 0.35, metalness: 0.35, map: floorTex, bumpMap: floorTex, bumpScale: 0.02, emissive: 0xd4a359, emissiveIntensity: 0.12 }),
      mirrorFloorHoriz: new THREE.MeshStandardMaterial({ color: 0x3d4744, roughness: 0.35, metalness: 0.35, map: floorTex, bumpMap: floorTex, bumpScale: 0.02, emissive: 0x769483, emissiveIntensity: 0.12 }),
      mirrorFloorVert: new THREE.MeshStandardMaterial({ color: 0x473d47, roughness: 0.35, metalness: 0.35, map: floorTex, bumpMap: floorTex, bumpScale: 0.02, emissive: 0x947694, emissiveIntensity: 0.12 }),
      outerGround: new THREE.MeshStandardMaterial({ color: 0x221f1b, roughness: 1.0, map: floorTex }),
      
      switchInactive: new THREE.MeshStandardMaterial({ color: PUZZLE_COLORS.switchInactive, roughness: 0.7 }),
      switchActive: new THREE.MeshStandardMaterial({ color: PUZZLE_COLORS.switchActive, roughness: 0.5, emissive: PUZZLE_COLORS.switchActive, emissiveIntensity: 0.5 }),
      gateMat: new THREE.MeshStandardMaterial({ color: 0x2f362e, roughness: 0.8, metalness: 0.2 }),
      gateDoorSealed: new THREE.MeshStandardMaterial({ color: 0x1f241e, roughness: 0.9, metalness: 0.4 }),
      gateDoorOpen: new THREE.MeshStandardMaterial({ color: 0x4a5948, transparent: true, opacity: 0.1 }),
      pressurePlate: new THREE.MeshStandardMaterial({ color: PUZZLE_COLORS.pressurePlateInactive }),
      pressurePlateActive: new THREE.MeshStandardMaterial({ color: PUZZLE_COLORS.pressurePlateActive, emissive: PUZZLE_COLORS.pressurePlateActive, emissiveIntensity: 0.4 }),
      oneWay: new THREE.MeshStandardMaterial({ color: PUZZLE_COLORS.oneWayArrow, emissive: PUZZLE_COLORS.oneWayArrow, emissiveIntensity: 0.2 }),
      stateWallSolid: new THREE.MeshStandardMaterial({ color: 0x6e7d66, roughness: 0.8, emissive: 0x6e7d66, emissiveIntensity: 0.1 }),
      ghostWall: new THREE.MeshStandardMaterial({ color: 0x76876c, transparent: true, opacity: 0.2 }),
      hiddenRevealed: new THREE.MeshStandardMaterial({ color: 0x76876c, emissive: 0x76876c, emissiveIntensity: 0.1 }),
      sequenceInactive: new THREE.MeshStandardMaterial({ color: 0x444444 }),
      sequenceActive: new THREE.MeshStandardMaterial({ color: PUZZLE_COLORS.sequenceActive, emissive: PUZZLE_COLORS.sequenceActive, emissiveIntensity: 0.4 }),
      sequenceTarget: new THREE.MeshStandardMaterial({ color: PUZZLE_COLORS.sequenceTarget, emissive: PUZZLE_COLORS.sequenceTarget, emissiveIntensity: 0.6 }),
      startMarker: new THREE.MeshStandardMaterial({ color: 0x8a9986, emissive: 0x8a9986, emissiveIntensity: 0.2 }),
      goalBase: new THREE.MeshStandardMaterial({ color: 0x3d352b, roughness: 0.8 }),
      goalCrystal: new THREE.MeshStandardMaterial({ color: 0xf5b042, roughness: 0.2, metalness: 0.6, emissive: 0xf5b042, emissiveIntensity: 0.6 }),
    };
  }, [themeConfig]);

  useFrame((_, delta) => {
    if (goalRef.current) {
      goalRef.current.rotation.y += delta * 0.5;
      goalRef.current.position.y = 0.5 + Math.sin(performance.now() * 0.002) * 0.08;
    }
    if (goalLightRef.current) {
      goalLightRef.current.intensity = 1.0 + Math.sin(performance.now() * 0.0015) * 0.3;
    }
  });

  // ======================================================================
  // Architectural Layout Generation
  // ======================================================================
  const { stdWalls, brokenWalls, lowWalls, pillars, arches, floorSlabs, fullMirrorSlabs, horizMirrorSlabs, vertMirrorSlabs, houseRoofs } = useMemo(() => {
    const sW = [], bW = [], lW = [], pL = [], aR = [], fS = [], fmS = [], hmS = [], vmS = [], hR = [];
    if (width === 0 || height === 0) return { stdWalls: sW, brokenWalls: bW, lowWalls: lW, pillars: pL, arches: aR, floorSlabs: fS, fullMirrorSlabs: fmS, horizMirrorSlabs: hmS, vertMirrorSlabs: vmS, houseRoofs: hR };

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const cellKey = `${x}-${y}`;
        const cellType = grid[y][x];
        
        if (cellType === 2) {
          continue;
        }

        const isGate = Boolean(gateMap[cellKey]);
        const isMw = Boolean(movingWallMap[cellKey]);
        const mwRet = movingWallMap[cellKey]?.isRetracted ?? false;
        const isHp = Boolean(hiddenPathMap[cellKey]);
        const hpRev = hiddenPathMap[cellKey]?.isRevealed ?? false;
        const isSolid = stateSolidSet.has(cellKey);
        
        const isWall = (cellType === 1 || (isMw && !mwRet) || isSolid) && !isGate && !(isHp && hpRev);
        
        // Always place a floor slab for playable area
        if (cellType !== 1 || isGate || (isMw && mwRet) || (isHp && hpRev)) {
          const jitterX = (getRand(x, y, 1) - 0.5) * 0.04;
          const jitterZ = (getRand(x, y, 2) - 0.5) * 0.04;
          const slabItem = { cellKey, position: [x + jitterX, -0.04, y + jitterZ], rotation: [0, (getRand(x, y, 3) - 0.5) * 0.1, 0] };
          
          const mz = mirrorZoneMap[cellKey];
          if (mz) {
            if (mz.type === 1) fmS.push(slabItem);
            else if (mz.type === 2) hmS.push(slabItem);
            else if (mz.type === 3) vmS.push(slabItem);
            else fS.push(slabItem);
          } else {
            fS.push(slabItem);
          }
        }

        if (isWall && !isSolid) {
          // Zone classification
          let distStart = startPos ? Math.hypot(x - startPos.x, y - startPos.y) : 99;
          let distGoal = goalPos ? Math.hypot(x - goalPos.x, y - goalPos.y) : 99;
          
          const rand = getRand(x, y, 5);
          const rotY = (getRand(x, y, 6) - 0.5) * 0.2;
          const rotY2 = (getRand(x, y, 7) - 0.5) * 0.3;
          const rotY3 = (getRand(x, y, 8) - 0.5) * 0.25;

          const pushStdWall = () => {
            sW.push({ cellKey, position: [x, 0.2, y], rotation: [0, rotY, 0] });
            sW.push({ cellKey, position: [x, 0.6, y], rotation: [0, rotY2, 0] });
            sW.push({ cellKey, position: [x, 1.0, y], rotation: [0, rotY3, 0] });
          };
          
          if (distStart < 6) {
            // Start zone: highly ruined, low walls, pillars
            if (rand < 0.2) pL.push({ cellKey, position: [x, WALL_HEIGHT*0.75, y], rotation: [0, rotY, 0] });
            else if (rand < 0.5) lW.push({ cellKey, position: [x, 0.15, y], rotation: [0, rotY, 0] });
            else {
              bW.push({ cellKey, position: [x, 0.175, y], rotation: [0, rotY, 0] });
              if (rand > 0.7) bW.push({ cellKey, position: [x, 0.5, y], rotation: [0, rotY2, 0] });
            }
          } else if (distGoal < 6) {
            // Goal zone: Monumental, pillars, arches
            if (rand < 0.3) {
              pL.push({ cellKey, position: [x - 0.4, WALL_HEIGHT*0.75, y], rotation: [0, 0, 0] });
              pL.push({ cellKey, position: [x + 0.4, WALL_HEIGHT*0.75, y], rotation: [0, 0, 0] });
              aR.push({ cellKey, position: [x, WALL_HEIGHT*1.5, y], rotation: [0, 0, 0] });
            } else {
              pushStdWall();
            }
          } else {
            // Normal zone: mix
            if (rand < 0.08) pL.push({ cellKey, position: [x, WALL_HEIGHT*0.75, y], rotation: [0, rotY*2, 0] });
            else if (rand < 0.15) {
              pushStdWall();
              hR.push({ cellKey, position: [x, WALL_HEIGHT + 0.25, y], rotation: [0, Math.PI/4, 0] });
            }
            else if (rand < 0.35) {
              bW.push({ cellKey, position: [x, 0.175, y], rotation: [0, rotY, 0] });
              if (rand > 0.25) bW.push({ cellKey, position: [x, 0.5, y], rotation: [0, rotY2, 0] });
            }
            else pushStdWall();
          }
        }
      }
    }
    return { stdWalls: sW, brokenWalls: bW, lowWalls: lW, pillars: pL, arches: aR, floorSlabs: fS, fullMirrorSlabs: fmS, horizMirrorSlabs: hmS, vertMirrorSlabs: vmS, houseRoofs: hR };
  }, [grid, width, height, gateMap, movingWallMap, hiddenPathMap, stateSolidSet, mirrorZoneMap, startPos, goalPos]);

  return (
    <group>
      {/* BACKGROUND FLOOR */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[(width - 1) / 2, -0.1, (height - 1) / 2]} receiveShadow>
        <planeGeometry args={[width * 15, height * 15]} />
        <meshStandardMaterial color={0x1a1815} roughness={1} />
      </mesh>

      {/* ARCHITECTURE INSTANCES */}
      <Instances geometry={largeStoneGeom} material={materials.wall} castShadow receiveShadow>
        {stdWalls.map((w, i) => <Instance key={`sw-${i}`} position={w.position} rotation={w.rotation} scale={!isBlind || visibleSet.has(w.cellKey) ? 1 : 0} />)}
      </Instances>
      
      <Instances geometry={brokenStoneGeom} material={materials.brokenWall} castShadow receiveShadow>
        {brokenWalls.map((w, i) => <Instance key={`bw-${i}`} position={w.position} rotation={w.rotation} scale={!isBlind || visibleSet.has(w.cellKey) ? 1 : 0} />)}
      </Instances>
      
      <Instances geometry={lowStoneGeom} material={materials.brokenWall} castShadow receiveShadow>
        {lowWalls.map((w, i) => <Instance key={`lw-${i}`} position={w.position} rotation={w.rotation} scale={!isBlind || visibleSet.has(w.cellKey) ? 1 : 0} />)}
      </Instances>
      
      <Instances geometry={pillarGeom} material={materials.pillar} castShadow receiveShadow>
        {pillars.map((w, i) => <Instance key={`pl-${i}`} position={w.position} rotation={w.rotation} scale={!isBlind || visibleSet.has(w.cellKey) ? 1 : 0} />)}
      </Instances>
      
      <Instances geometry={archTopGeom} material={materials.wall} castShadow receiveShadow>
        {arches.map((w, i) => <Instance key={`ar-${i}`} position={w.position} rotation={w.rotation} scale={!isBlind || visibleSet.has(w.cellKey) ? 1 : 0} />)}
      </Instances>

      <Instances geometry={floorSlabGeom} material={materials.floorSlab} receiveShadow>
        {floorSlabs.map((f, i) => <Instance key={`fs-${i}`} position={f.position} rotation={f.rotation} scale={!isBlind || visibleSet.has(f.cellKey) ? 1 : 0} />)}
      </Instances>
      
      <Instances geometry={floorSlabGeom} material={materials.mirrorFloorFull} receiveShadow>
        {fullMirrorSlabs.map((f, i) => <Instance key={`fms-${i}`} position={f.position} rotation={f.rotation} scale={!isBlind || visibleSet.has(f.cellKey) ? 1 : 0} />)}
      </Instances>

      <Instances geometry={floorSlabGeom} material={materials.mirrorFloorHoriz} receiveShadow>
        {horizMirrorSlabs.map((f, i) => <Instance key={`hms-${i}`} position={f.position} rotation={f.rotation} scale={!isBlind || visibleSet.has(f.cellKey) ? 1 : 0} />)}
      </Instances>

      <Instances geometry={floorSlabGeom} material={materials.mirrorFloorVert} receiveShadow>
        {vertMirrorSlabs.map((f, i) => <Instance key={`vms-${i}`} position={f.position} rotation={f.rotation} scale={!isBlind || visibleSet.has(f.cellKey) ? 1 : 0} />)}
      </Instances>
      
      <Instances geometry={houseRoofGeom} material={materials.wall} castShadow receiveShadow>
        {houseRoofs.map((w, i) => <Instance key={`hr-${i}`} position={w.position} rotation={w.rotation} scale={!isBlind || visibleSet.has(w.cellKey) ? 1 : 0} />)}
      </Instances>

      {/* STATE CHANGE WALLS */}
      {Array.from(stateSolidSet).map((key, i) => {
        if (isBlind && !visibleSet.has(key)) return null;
        const [x, y] = key.split('-');
        return <mesh key={`scs-${i}`} geometry={largeStoneGeom} material={materials.stateWallSolid} position={[+x, 0.2, +y]} castShadow receiveShadow />;
      })}
      {Array.from(stateGhostSet).map((key, i) => {
        if (isBlind && !visibleSet.has(key)) return null;
        const [x, y] = key.split('-');
        return <mesh key={`scg-${i}`} geometry={largeStoneGeom} material={materials.ghostWall} position={[+x, 0.2, +y]} />;
      })}

      {/* START & GOAL */}
      {startPos && (!isBlind || visibleSet.has(`${startPos.x}-${startPos.y}`)) && (
        <group position={[startPos.x, 0, startPos.y]}>
          <mesh geometry={startRingGeometry} material={materials.startMarker} position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} />
          <pointLight color={0x8a9986} intensity={0.5} distance={3} position={[0, 0.5, 0]} />
        </group>
      )}

      {goalPos && (!isBlind || visibleSet.has(`${goalPos.x}-${goalPos.y}`)) && (
        <group position={[goalPos.x, 0, goalPos.y]}>
          <mesh geometry={goalBaseGeometry} material={materials.goalBase} position={[0, 0.1, 0]} castShadow />
          <group ref={goalRef}>
            <mesh geometry={goalCrystalGeometry} material={materials.goalCrystal} position={[0, 0, 0]} castShadow />
          </group>
          <pointLight ref={goalLightRef} color={0xf5b042} intensity={1.5} distance={6} position={[0, 0.8, 0]} />
        </group>
      )}

      {/* MECHANISMS */}
      {switches.map((sw, i) => {
        if (isBlind && !visibleSet.has(`${sw.x}-${sw.y}`)) return null;
        // Distinct mechanism logic
        if (sw.id === 1) { // Mechanism A (Rotating disk)
           return (
             <group key={`sw-${i}`} position={[sw.x, 0, sw.y]}>
               <mesh geometry={mechanismAGeometry} material={sw.isActive ? materials.switchActive : materials.switchInactive} position={[0, 0.05, 0]} castShadow />
               <mesh geometry={buttonGeometry} material={materials.pillar} position={[0, 0.12, 0]} rotation={[0, sw.isActive ? Math.PI/4 : 0, 0]} castShadow />
               {sw.isActive && <pointLight color={PUZZLE_COLORS.switchActive} intensity={0.8} distance={3} position={[0, 0.5, 0]} />}
             </group>
           );
        } else if (sw.id === 2) { // Mechanism B (Lever / Assembly)
           return (
             <group key={`sw-${i}`} position={[sw.x, 0, sw.y]}>
               <mesh geometry={mechanismBGeometry} material={materials.pillar} position={[0, 0.2, 0]} castShadow />
               <mesh geometry={leverGeometry} material={materials.switchInactive} position={[0, 0.4, 0]} rotation={[sw.isActive ? 0.5 : -0.5, 0, 0]} castShadow />
               {sw.isActive && <pointLight color={PUZZLE_COLORS.switchActive} intensity={0.8} distance={3} position={[0, 0.5, 0]} />}
             </group>
           );
        }
        return (
          <group key={`sw-${i}`} position={[sw.x, 0, sw.y]}>
            <mesh geometry={pedestalGeometry} material={sw.isActive ? materials.switchActive : materials.switchInactive} position={[0, 0.06, 0]} castShadow />
            <mesh geometry={buttonGeometry} material={sw.isActive ? materials.switchActive : materials.switchInactive} position={[0, sw.isActive ? 0.1 : 0.14, 0]} castShadow />
            {sw.isActive && <pointLight color={PUZZLE_COLORS.switchActive} intensity={0.8} distance={3} position={[0, 0.5, 0]} />}
          </group>
        );
      })}

      {gates.map((g, i) => {
        if (isBlind && !visibleSet.has(`${g.x}-${g.y}`)) return null;
        // Distinct gate logic (Bridge vs Architectural Gate)
        if (g.id === 3) { // The Bridge
           const bridgeY = g.isOpen ? -0.05 : -1.0; // Retracted when closed
           return (
             <group key={`gate-${i}`} position={[g.x, 0, g.y]}>
               <mesh geometry={bridgeGeometry} material={materials.floorSlab} position={[0, bridgeY, 0]} receiveShadow />
             </group>
           );
        }
        
        const matDoor = g.isOpen ? materials.gateDoorOpen : materials.gateDoorSealed;
        const doorY = g.isOpen ? -WALL_HEIGHT * 0.4 : WALL_HEIGHT * 0.55;
        return (
          <group key={`gate-${i}`} position={[g.x, 0, g.y]}>
            <mesh geometry={gatePillarGeometry} material={materials.gateMat} position={[-0.45, WALL_HEIGHT * 0.6, 0]} castShadow />
            <mesh geometry={gatePillarGeometry} material={materials.gateMat} position={[0.45, WALL_HEIGHT * 0.6, 0]} castShadow />
            <mesh geometry={archTopGeom} material={materials.gateMat} position={[0, WALL_HEIGHT * 1.25, 0]} castShadow />
            <mesh geometry={gateDoorGeometry} material={matDoor} position={[0, doorY, 0]} castShadow />
          </group>
        );
      })}

      {pressurePlates.map((pp, i) => {
        if (isBlind && !visibleSet.has(`${pp.x}-${pp.y}`)) return null;
        return (
          <group key={`pp-${i}`} position={[pp.x, 0, pp.y]}>
            <mesh geometry={plateGeometry} material={pp.isPressed ? materials.pressurePlateActive : materials.pressurePlate} position={[0, pp.isPressed ? 0.01 : 0.03, 0]} receiveShadow />
            {pp.isPressed && <pointLight color={PUZZLE_COLORS.pressurePlateActive} intensity={0.6} distance={3} position={[0, 0.5, 0]} />}
          </group>
        );
      })}

      {hiddenPaths.map((hp, i) => {
        if (!hp.isRevealed || (isBlind && !visibleSet.has(`${hp.x}-${hp.y}`))) return null;
        return <mesh key={`hpr-${i}`} geometry={floorSlabGeom} material={materials.hiddenRevealed} position={[hp.x, -0.02, hp.y]} receiveShadow />;
      })}

      {Object.entries(sequenceRuneMap).map(([key, rune]) => {
        if (isBlind && !visibleSet.has(key)) return null;
        const [x, y] = key.split('-');
        let mat = materials.sequenceInactive;
        if (rune.isActivated) mat = materials.sequenceActive;
        else if (rune.isNextTarget) mat = materials.sequenceTarget;
        return (
          <group key={`seq-${key}`} position={[+x, 0, +y]}>
            {/* Standing stone */}
            <mesh geometry={runePillarGeometry} material={materials.pillar} position={[0, WALL_HEIGHT * 0.4, 0]} castShadow />
            {/* Embedded rune glow */}
            <mesh geometry={plateGeometry} material={mat} position={[0, WALL_HEIGHT * 0.6, 0.16]} rotation={[Math.PI/2, 0, 0]} scale={[0.4, 0.4, 0.4]} />
            
            {rune.isNextTarget && <pointLight color={PUZZLE_COLORS.sequenceTarget} intensity={0.8} distance={3} position={[0, 0.5, 0]} />}
            {rune.isActivated && <pointLight color={PUZZLE_COLORS.sequenceActive} intensity={0.5} distance={2} position={[0, 0.8, 0.4]} />}
          </group>
        );
      })}
      {commitmentZones.flatMap((cz, i) => 
        cz.affectedCells.map((cell, cIdx) => (
          <CollapsingWall
            key={`cz-${i}-${cIdx}`}
            position={cell}
            isActivated={cz.state > 0}
            materials={materials}
            wallGeometry={largeStoneGeom}
          />
        ))
      )}
      {routeSegments.flatMap((seg) =>
        seg.cells.map((cell, cIdx) => (
          <CollapsingWall
            key={`rs-${seg.id}-${cIdx}`}
            position={cell}
            isActivated={seg.state > 0}
            materials={materials}
            wallGeometry={largeStoneGeom}
          />
        ))
      )}
    </group>
  );
}

function arePropsEqual(prev, next) {
  if (prev.grid !== next.grid || prev.startPos !== next.startPos || prev.goalPos !== next.goalPos) return false;
  if (prev.isBlind !== next.isBlind) return false;
  if (prev.visibleSet !== next.visibleSet) return false;
  const arrayProps = ['switches', 'gates', 'pressurePlates', 'movingWalls', 'stateChanges', 'hiddenPaths', 'sequenceLocks', 'commitmentZones', 'routeSegments'];
  for (const key of arrayProps) {
    if (JSON.stringify(prev[key]) !== JSON.stringify(next[key])) return false;
  }
  return true;
}

export default React.memo(MazeRenderer3D, arePropsEqual);
