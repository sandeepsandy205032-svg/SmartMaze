/**
 * HuntersRenderer3D.jsx - SmartMaze Ancient Ruin Guardians 3D Renderer
 *
 * SMOOTH ANIMATIONS:
 * - Exponential lerp for position (no teleporting)
 * - Per-hunter walk phase accumulator for gait
 * - Armored patrol idle sway
 * - Alert/Chase head-turn and speed boost
 * - Search scan rotation
 * - Lantern flicker per state
 * - Smooth facing rotation with shortest-path correction
 */

import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import * as smartMazeEngine from '../wasm/smartMazeEngine';

const HUNTER_MOVE_SPEED = 7.0;
const HUNTER_ROT_SPEED  = 12.0;

// Shared geometries (created once, reused by all hunters)
const bodyRobeGeom   = new THREE.CylinderGeometry(0.22, 0.30, 0.68, 8);
const armorChestGeom = new THREE.BoxGeometry(0.36, 0.34, 0.26);
const shoulderGeom   = new THREE.BoxGeometry(0.13, 0.09, 0.17);
const headCowlGeom   = new THREE.CylinderGeometry(0.15, 0.21, 0.30, 8);
const visorGeom      = new THREE.BoxGeometry(0.17, 0.04, 0.07);
const legGeom        = new THREE.BoxGeometry(0.11, 0.40, 0.11);
const bootGeom       = new THREE.BoxGeometry(0.12, 0.11, 0.16);
const armGeom        = new THREE.BoxGeometry(0.09, 0.38, 0.09);
const staffGeom      = new THREE.CylinderGeometry(0.02, 0.02, 1.05, 6);
const lanternGeom    = new THREE.DodecahedronGeometry(0.08, 0);
const shadowGeom     = new THREE.PlaneGeometry(0.7, 0.7);

// Shared base materials
const robeMat        = new THREE.MeshStandardMaterial({ color: 0x272b25, roughness: 0.9, metalness: 0.05 });
const armorMat       = new THREE.MeshStandardMaterial({ color: 0x5a4a35, roughness: 0.55, metalness: 0.55 });
const cowlMat        = new THREE.MeshStandardMaterial({ color: 0x1f221d, roughness: 0.95, metalness: 0.02 });
const staffMat       = new THREE.MeshStandardMaterial({ color: 0x3d352b, roughness: 0.7,  metalness: 0.4  });
const shadowMat      = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35, depthWrite: false });

export default function HuntersRenderer3D({
  isReady     = true,
  isPaused    = false,
  isCompleted = false,
  isLevelFailed = false,
  onPlayerCaught,
  isBlind = false,
  visibleSet = null,
}) {
  const [hunterCount, setHunterCount] = React.useState(() => smartMazeEngine.getHunterCount());

  // Per-hunter refs arrays
  const groupRefs      = useRef([]);
  const bodyRefs       = useRef([]);
  const leftLegRefs    = useRef([]);
  const rightLegRefs   = useRef([]);
  const leftArmRefs    = useRef([]);
  const rightArmRefs   = useRef([]);
  const headRefs       = useRef([]);
  const eyeMeshRefs    = useRef([]);
  const lanternRefs    = useRef([]);
  const lightRefs      = useRef([]);

  // Per-hunter smooth state
  const smoothPos      = useRef([]);
  const facingAngles   = useRef([]);
  const walkPhases     = useRef([]);
  const caughtTriggeredRef = useRef(false);

  // Initialise per-hunter state on mount / hunter count change
  useEffect(() => {
    smoothPos.current    = Array.from({ length: hunterCount }, () => new THREE.Vector3());
    facingAngles.current = Array(hunterCount).fill(0);
    walkPhases.current   = Array(hunterCount).fill(0);
    caughtTriggeredRef.current = false;
  }, [hunterCount]);

  useEffect(() => {
    smoothPos.current = Array.from({ length: hunterCount }, () => new THREE.Vector3());
    facingAngles.current = Array(hunterCount).fill(0);
    walkPhases.current = Array(hunterCount).fill(0);
    caughtTriggeredRef.current = false;
  }, [isLevelFailed, isCompleted, hunterCount, isReady]);

  // Per-hunter eye/lantern glow materials (instanced to allow independent state)
  const hunterGlowMats = useMemo(() => {
    return Array.from({ length: Math.max(hunterCount, 1) }, (_, i) => ({
      patrol: new THREE.MeshStandardMaterial({ color: 0xd4973b, emissive: 0xd4973b, emissiveIntensity: 0.7,  roughness: 0.2 }),
      alert:  new THREE.MeshStandardMaterial({ color: 0xe64a19, emissive: 0xe64a19, emissiveIntensity: 1.3,  roughness: 0.1 }),
      search: new THREE.MeshStandardMaterial({ color: 0xf5b042, emissive: 0xf5b042, emissiveIntensity: 0.9,  roughness: 0.2 }),
    }));
  }, [hunterCount]);

  useFrame((state, delta) => {
    const activeHunterCount = smartMazeEngine.getHunterCount();
    if (activeHunterCount !== hunterCount) {
      setHunterCount(activeHunterCount);
    }
    if (!isReady || activeHunterCount === 0 || isPaused || isCompleted || isLevelFailed || smartMazeEngine.isWon()) return;

    const dt   = Math.min(delta, 0.08);
    const time = state.clock.getElapsedTime();

    // Advance C++ simulation
    smartMazeEngine.updateHunters(dt);

    // Catch detection (only when level is active and not won)
    if (!smartMazeEngine.isWon() && smartMazeEngine.isPlayerCaught() && !caughtTriggeredRef.current) {
      caughtTriggeredRef.current = true;
      if (onPlayerCaught) onPlayerCaught();
    }

    const posAlpha = 1.0 - Math.pow(0.001, dt * HUNTER_MOVE_SPEED);

    for (let i = 0; i < activeHunterCount; i++) {
      const grp = groupRefs.current[i];
      if (!grp) continue;

      // --- Read authoritative C++ state ---
      const cx    = smartMazeEngine.getHunterX(i);
      const cy    = smartMazeEngine.getHunterY(i);
      const state_i = smartMazeEngine.getHunterState(i);
      const angle = smartMazeEngine.getHunterFacingAngle(i);

      // --- Blind maze visibility check ---
      const hGridX = Math.round(cx);
      const hGridY = Math.round(cy);
      const isVisibleInBlind = !isBlind || !visibleSet || visibleSet.has(`${hGridX}-${hGridY}`);
      grp.visible = isVisibleInBlind;

      // --- Smooth position lerp ---
      if (!smoothPos.current[i]) smoothPos.current[i] = new THREE.Vector3(cx, 0, cy);
      smoothPos.current[i].x = THREE.MathUtils.lerp(smoothPos.current[i].x, cx, Math.min(posAlpha, 0.98));
      smoothPos.current[i].z = THREE.MathUtils.lerp(smoothPos.current[i].z, cy, Math.min(posAlpha, 0.98));

      grp.position.set(smoothPos.current[i].x, 0, smoothPos.current[i].z);

      // --- Smooth rotation (shortest path) ---
      // C++ angle: 0=East, +x; PI/2=South, +y => Three.js Y rotation = -(angle) + PI/2
      const targetRotY = -angle + Math.PI / 2;
      let diff = targetRotY - grp.rotation.y;
      while (diff < -Math.PI) diff += Math.PI * 2;
      while (diff >  Math.PI) diff -= Math.PI * 2;
      grp.rotation.y += diff * Math.min(HUNTER_ROT_SPEED * dt, 1.0);

      // --- Determine motion & speed multiplier ---
      const isChasing  = (state_i === 2); // CHASE
      const isAlert    = (state_i === 1); // ALERT (standing still, turning)
      const isSearch   = (state_i === 3); // SEARCH
      const isMoving   = !isAlert;

      // Speed of walk cycle scales with hunter state
      const walkSpeed = isChasing ? 13.0 : isSearch ? 6.5 : 8.5;

      // --- Body bob & limb animation ---
      const bodyRef = bodyRefs.current[i];
      if (bodyRef) {
        if (isMoving) {
          walkPhases.current[i] += dt * walkSpeed;
          const w = walkPhases.current[i];
          bodyRef.position.y = Math.abs(Math.sin(w)) * 0.04;

          const ll = leftLegRefs.current[i];
          const rl = rightLegRefs.current[i];
          const la = leftArmRefs.current[i];
          const ra = rightArmRefs.current[i];

          if (ll) ll.rotation.x =  Math.sin(w) * (isChasing ? 0.7 : 0.5);
          if (rl) rl.rotation.x = -Math.sin(w) * (isChasing ? 0.7 : 0.5);
          if (la) la.rotation.x = -Math.sin(w) * 0.4;
          if (ra) ra.rotation.x =  Math.sin(w) * 0.4;
        } else {
          // Alert idle sway
          bodyRef.position.y = Math.sin(time * 1.8 + i) * 0.012;
          const ll = leftLegRefs.current[i];
          const rl = rightLegRefs.current[i];
          const la = leftArmRefs.current[i];
          const ra = rightArmRefs.current[i];
          if (ll) ll.rotation.x = THREE.MathUtils.lerp(ll.rotation.x, 0, 10 * dt);
          if (rl) rl.rotation.x = THREE.MathUtils.lerp(rl.rotation.x, 0, 10 * dt);
          if (la) la.rotation.x = THREE.MathUtils.lerp(la.rotation.x, 0.05, 8 * dt);
          if (ra) ra.rotation.x = THREE.MathUtils.lerp(ra.rotation.x, 0.05, 8 * dt);
        }
      }

      // Head look-around during SEARCH
      const headRef = headRefs.current[i];
      if (headRef) {
        if (isSearch) {
          headRef.rotation.y = Math.sin(time * 1.5 + i * 2.1) * 0.55;
        } else if (isAlert) {
          headRef.rotation.y = THREE.MathUtils.lerp(headRef.rotation.y, 0, 6 * dt);
        }
      }

      // --- Eye / Lantern glow state ---
      const mats = hunterGlowMats[i] || hunterGlowMats[0];
      const eyeMesh = eyeMeshRefs.current[i];
      const lantern = lanternRefs.current[i];
      const light   = lightRefs.current[i];

      let targetMat;
      let lightColor, lightBaseIntensity;
      if (state_i === 1 || state_i === 2) {
        targetMat = mats.alert; lightColor = 0xe64a19; lightBaseIntensity = 1.5;
      } else if (state_i === 3) {
        targetMat = mats.search; lightColor = 0xf5b042; lightBaseIntensity = 1.1;
      } else {
        targetMat = mats.patrol; lightColor = 0xd4973b; lightBaseIntensity = 0.75;
      }

      if (eyeMesh && eyeMesh.material !== targetMat) eyeMesh.material = targetMat;
      if (lantern && lantern.material !== targetMat) lantern.material  = targetMat;

      if (light) {
        light.color.setHex(lightColor);
        // Flicker per hunter with unique phase offset
        const flicker = 1.0 + Math.sin(time * 9.1 + i * 3.7) * 0.08 + Math.sin(time * 5.3 + i) * 0.04;
        light.intensity = lightBaseIntensity * flicker;
      }
    }
  });

  if (hunterCount === 0) return null;

  return (
    <group>
      {Array.from({ length: hunterCount }).map((_, idx) => (
        <group
          key={`hunter-${idx}`}
          ref={(el) => (groupRefs.current[idx] = el)}
          position={[0, 0, 0]}
        >
          {/* Contact shadow */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} material={shadowMat} geometry={shadowGeom} />

          {/* Body assembly */}
          <group ref={(el) => (bodyRefs.current[idx] = el)}>

            {/* Robed torso */}
            <mesh geometry={bodyRobeGeom} material={robeMat} position={[0, 0.34, 0]} castShadow receiveShadow />

            {/* Armor chest plate */}
            <mesh geometry={armorChestGeom} material={armorMat} position={[0, 0.60, 0]} castShadow />

            {/* Shoulder pauldrons */}
            <mesh geometry={shoulderGeom} material={armorMat} position={[-0.21, 0.74, 0]} castShadow />
            <mesh geometry={shoulderGeom} material={armorMat} position={[ 0.21, 0.74, 0]} castShadow />

            {/* Cowl helm */}
            <group ref={(el) => (headRefs.current[idx] = el)} position={[0, 0.89, 0]}>
              <mesh geometry={headCowlGeom} material={cowlMat} castShadow />
              {/* Glowing visor slit */}
              <mesh
                ref={(el) => (eyeMeshRefs.current[idx] = el)}
                geometry={visorGeom}
                material={robeMat}
                position={[0, 0, 0.14]}
              />
            </group>

            {/* Left arm */}
            <group ref={(el) => (leftArmRefs.current[idx] = el)} position={[-0.22, 0.70, 0]}>
              <mesh geometry={armGeom} material={robeMat} position={[0, -0.19, 0]} castShadow />
            </group>

            {/* Right arm — holds staff & lantern */}
            <group ref={(el) => (rightArmRefs.current[idx] = el)} position={[0.22, 0.70, 0]}>
              <mesh geometry={armGeom} material={robeMat} position={[0, -0.19, 0]} castShadow />
              <group position={[0.06, -0.45, 0.14]}>
                <mesh geometry={staffGeom}   material={staffMat} castShadow />
                <mesh
                  ref={(el) => (lanternRefs.current[idx] = el)}
                  geometry={lanternGeom}
                  material={robeMat}
                  position={[0, 0.46, 0.04]}
                />
                <pointLight
                  ref={(el) => (lightRefs.current[idx] = el)}
                  color={0xd4973b}
                  intensity={0.8}
                  distance={4.0}
                  position={[0, 0.50, 0.1]}
                />
              </group>
            </group>

            {/* Left leg */}
            <group ref={(el) => (leftLegRefs.current[idx] = el)} position={[-0.09, 0.38, 0]}>
              <mesh geometry={legGeom}  material={robeMat} position={[0, -0.20, 0]} castShadow receiveShadow />
              <mesh geometry={bootGeom} material={armorMat} position={[0, -0.38, 0.02]} castShadow />
            </group>

            {/* Right leg */}
            <group ref={(el) => (rightLegRefs.current[idx] = el)} position={[0.09, 0.38, 0]}>
              <mesh geometry={legGeom}  material={robeMat} position={[0, -0.20, 0]} castShadow receiveShadow />
              <mesh geometry={bootGeom} material={armorMat} position={[0, -0.38, 0.02]} castShadow />
            </group>

          </group>
        </group>
      ))}
    </group>
  );
}
