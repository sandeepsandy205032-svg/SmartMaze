/**
 * PlayerCharacter3D.jsx - SmartMaze 3D Player Entity
 * Smooth animations: exponential lerp, walk phase accumulator, lantern flicker.
 */

import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { gridToWorld } from './coordinateSystem';

const ORB_Y = 0;
const MOVE_SPEED = 9.0;
const ROTATION_SPEED = 14.0;
const BUMP_LERP_SPEED = 16;
const BUMP_DISTANCE = 0.18;

export default function PlayerOrb3D({
  pos,
  isMoving = false,
  blockedBump = null,
  playerLightColor = 0xffc373,
  playerLightIntensity = 0.5,
  playerLightDistance = 4.5,
  reducedMotion = false,
  visualPosRef = null,
}) {
  const groupRef = useRef();
  const characterRef = useRef();
  const bodyGroupRef = useRef();
  const lightRef = useRef();
  const leftLegRef = useRef();
  const rightLegRef = useRef();
  const leftArmRef = useRef();
  const rightArmRef = useRef();
  const headRef = useRef();

  const currentPos = useRef(new THREE.Vector3());
  const targetPos = useRef(new THREE.Vector3());
  const bumpOffset = useRef(new THREE.Vector3());
  const bumpTarget = useRef(new THREE.Vector3());
  const initialized = useRef(false);
  const facingAngleRef = useRef(0);
  const isActuallyMoving = useRef(false);
  const walkPhase = useRef(0);
  const lastTargetKey = useRef('');

  useEffect(() => {
    const key = `${pos.x},${pos.y}`;
    if (key !== lastTargetKey.current) {
      lastTargetKey.current = key;
      const prevX = targetPos.current.x;
      const prevZ = targetPos.current.z;
      targetPos.current.set(pos.x, ORB_Y, pos.y);
      const dx = pos.x - prevX;
      const dz = pos.y - prevZ;
      if (Math.abs(dx) > 0.01 || Math.abs(dz) > 0.01) {
        facingAngleRef.current = Math.atan2(dx, dz);
      }
    }
  }, [pos.x, pos.y]);

  useEffect(() => {
    if (blockedBump && !reducedMotion) {
      bumpTarget.current.set(blockedBump.dx * BUMP_DISTANCE, 0, blockedBump.dy * BUMP_DISTANCE);
      facingAngleRef.current = Math.atan2(blockedBump.dx, blockedBump.dy);
    }
  }, [blockedBump, reducedMotion]);

  const matCoat    = useMemo(() => new THREE.MeshStandardMaterial({ color: 0x3d4a3a, roughness: 0.95, metalness: 0.02 }), []);
  const matPants   = useMemo(() => new THREE.MeshStandardMaterial({ color: 0x222422, roughness: 0.9,  metalness: 0.05 }), []);
  const matLeather = useMemo(() => new THREE.MeshStandardMaterial({ color: 0x382a1d, roughness: 0.85, metalness: 0.1  }), []);
  const matSkin    = useMemo(() => new THREE.MeshStandardMaterial({ color: 0xb59a85, roughness: 0.6,  metalness: 0.1  }), []);
  const matHood    = useMemo(() => new THREE.MeshStandardMaterial({ color: 0x242220, roughness: 0.95, metalness: 0.02 }), []);
  const matLantern = useMemo(() => new THREE.MeshStandardMaterial({ color: 0x1a1a1a, metalness: 0.8,  roughness: 0.4  }), []);
  const matGlow    = useMemo(() => new THREE.MeshStandardMaterial({ color: 0xffd580, emissive: 0xd67622, emissiveIntensity: 1.5 }), []);
  const matShadow  = useMemo(() => new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.45, depthWrite: false }), []);

  const geomTorso        = useMemo(() => new THREE.BoxGeometry(0.32, 0.42, 0.2), []);
  const geomCoatSkirt    = useMemo(() => new THREE.CylinderGeometry(0.18, 0.22, 0.2, 8), []);
  const geomBelt         = useMemo(() => new THREE.BoxGeometry(0.33, 0.06, 0.21), []);
  const geomHead         = useMemo(() => new THREE.SphereGeometry(0.11, 16, 16), []);
  const geomNeck         = useMemo(() => new THREE.CylinderGeometry(0.04, 0.05, 0.08, 8), []);
  const geomHood         = useMemo(() => new THREE.BoxGeometry(0.24, 0.26, 0.24), []);
  const geomLeg          = useMemo(() => new THREE.BoxGeometry(0.12, 0.55, 0.12), []);
  const geomBoot         = useMemo(() => new THREE.BoxGeometry(0.13, 0.12, 0.18), []);
  const geomArm          = useMemo(() => new THREE.BoxGeometry(0.09, 0.48, 0.09), []);
  const geomHand         = useMemo(() => new THREE.BoxGeometry(0.07, 0.09, 0.07), []);
  const geomPouch        = useMemo(() => new THREE.BoxGeometry(0.1, 0.12, 0.08), []);
  const geomLanternFrame = useMemo(() => new THREE.CylinderGeometry(0.04, 0.05, 0.12, 6), []);
  const geomLanternCore  = useMemo(() => new THREE.SphereGeometry(0.03, 8, 8), []);
  const geomShadow       = useMemo(() => new THREE.PlaneGeometry(0.9, 0.9), []);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const dt = Math.min(delta, 0.05);
    const time = state.clock.getElapsedTime();

    if (!initialized.current) {
      if (targetPos.current.lengthSq() === 0) targetPos.current.set(pos.x, ORB_Y, pos.y);
      currentPos.current.copy(targetPos.current);
      initialized.current = true;
    }

    // Smooth position - exponential lerp
    const dist = currentPos.current.distanceTo(targetPos.current);
    isActuallyMoving.current = dist > 0.025;
    if (!reducedMotion) {
      const alpha = 1.0 - Math.pow(0.001, dt * MOVE_SPEED);
      currentPos.current.lerp(targetPos.current, Math.min(alpha, 0.98));
    } else {
      currentPos.current.copy(targetPos.current);
    }

    // Bump
    if (!reducedMotion) {
      bumpOffset.current.lerp(bumpTarget.current, BUMP_LERP_SPEED * dt);
      if (bumpTarget.current.lengthSq() > 0.0001 && bumpOffset.current.distanceTo(bumpTarget.current) < 0.012) {
        bumpTarget.current.set(0, 0, 0);
      }
    }

    // Apply position
    const lx = currentPos.current.x + bumpOffset.current.x;
    const lz = currentPos.current.z + bumpOffset.current.z;
    const wPos = gridToWorld(lx, lz);
    groupRef.current.position.set(wPos.x, wPos.y + ORB_Y, wPos.z);
    if (visualPosRef) visualPosRef.current.set(lx, lz, 0);

    // Smooth rotation
    if (characterRef.current) {
      let diff = facingAngleRef.current - characterRef.current.rotation.y;
      while (diff < -Math.PI) diff += Math.PI * 2;
      while (diff >  Math.PI) diff -= Math.PI * 2;
      characterRef.current.rotation.y += diff * Math.min(ROTATION_SPEED * dt, 1.0);
    }

    if (!bodyGroupRef.current) return;
    const moving = isActuallyMoving.current;

    if (moving && !reducedMotion) {
      walkPhase.current += dt * 9.5;
      const w = walkPhase.current;
      bodyGroupRef.current.position.y = Math.abs(Math.sin(w)) * 0.05;
      if (leftLegRef.current)  leftLegRef.current.rotation.x  =  Math.sin(w) * 0.6;
      if (rightLegRef.current) rightLegRef.current.rotation.x = -Math.sin(w) * 0.6;
      if (leftArmRef.current)  leftArmRef.current.rotation.x  = -Math.sin(w) * 0.45;
      if (rightArmRef.current) rightArmRef.current.rotation.x  =  Math.sin(w) * 0.45;
      if (headRef.current)     headRef.current.rotation.z = Math.sin(w * 0.5) * 0.06;
    } else {
      bodyGroupRef.current.position.y = Math.sin(time * 1.4) * 0.014;
      if (leftLegRef.current)  leftLegRef.current.rotation.x  = THREE.MathUtils.lerp(leftLegRef.current.rotation.x,  0,    12 * dt);
      if (rightLegRef.current) rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, 0,    12 * dt);
      if (leftArmRef.current)  leftArmRef.current.rotation.x  = THREE.MathUtils.lerp(leftArmRef.current.rotation.x,  0.06, 10 * dt);
      if (rightArmRef.current) rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, 0.06, 10 * dt);
      if (headRef.current) {
        headRef.current.rotation.z = THREE.MathUtils.lerp(headRef.current.rotation.z, 0, 8 * dt);
        headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, 0, 6 * dt);
      }
    }

    // Lantern flicker
    if (lightRef.current && !reducedMotion) {
      const flicker = 1.0 + Math.sin(time * 11.3) * 0.07 + Math.sin(time * 7.9) * 0.04;
      lightRef.current.intensity = playerLightIntensity * flicker;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} material={matShadow} geometry={geomShadow} />
      <group ref={characterRef}>
        <group ref={bodyGroupRef}>
          <group position={[0, 0.76, 0]}>
            <mesh castShadow receiveShadow material={matCoat}    geometry={geomTorso}     />
            <mesh position={[0, -0.21, 0]}       castShadow receiveShadow material={matLeather} geometry={geomBelt}      />
            <mesh position={[0.12, -0.21, 0.11]} castShadow receiveShadow material={matLeather} geometry={geomPouch}     />
            <mesh position={[0, -0.32, 0]}       castShadow receiveShadow material={matCoat}    geometry={geomCoatSkirt} />
          </group>
          <group ref={headRef} position={[0, 0.98, 0]}>
            <mesh position={[0, 0.03, 0]}     castShadow receiveShadow material={matSkin} geometry={geomNeck} />
            <mesh position={[0, 0.14, 0.03]}  castShadow receiveShadow material={matSkin} geometry={geomHead} />
            <mesh position={[0, 0.16, -0.01]} castShadow receiveShadow material={matHood} geometry={geomHood} />
          </group>
          <group ref={leftArmRef} position={[-0.2, 0.92, 0]}>
            <mesh position={[0, -0.24, 0]} castShadow receiveShadow material={matCoat} geometry={geomArm}  />
            <mesh position={[0, -0.52, 0]} castShadow receiveShadow material={matSkin} geometry={geomHand} />
          </group>
          <group ref={rightArmRef} position={[0.2, 0.92, 0]}>
            <mesh position={[0, -0.24, 0]} castShadow receiveShadow material={matCoat} geometry={geomArm}  />
            <mesh position={[0, -0.52, 0]} castShadow receiveShadow material={matSkin} geometry={geomHand} />
            <group position={[0, -0.62, 0.05]}>
              <mesh castShadow material={matLantern} geometry={geomLanternFrame} />
              <mesh            material={matGlow}    geometry={geomLanternCore}  />
              <pointLight ref={lightRef} color={playerLightColor} intensity={playerLightIntensity}
                distance={playerLightDistance} decay={2} castShadow
                shadow-mapSize={[512, 512]} shadow-bias={-0.005} />
            </group>
          </group>
          <group ref={leftLegRef} position={[-0.09, 0.55, 0]}>
            <mesh position={[0, -0.275, 0]}  castShadow receiveShadow material={matPants}   geometry={geomLeg}  />
            <mesh position={[0, -0.49, 0.03]} castShadow receiveShadow material={matLeather} geometry={geomBoot} />
          </group>
          <group ref={rightLegRef} position={[0.09, 0.55, 0]}>
            <mesh position={[0, -0.275, 0]}  castShadow receiveShadow material={matPants}   geometry={geomLeg}  />
            <mesh position={[0, -0.49, 0.03]} castShadow receiveShadow material={matLeather} geometry={geomBoot} />
          </group>
        </group>
      </group>
    </group>
  );
}
