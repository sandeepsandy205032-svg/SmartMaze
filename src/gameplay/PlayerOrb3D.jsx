/**
 * PlayerCharacter3D.jsx — SmartMaze 3D Player Entity
 *
 * REALISTIC 3D HUMAN EXPLORER
 * - Realistic human proportions (1.2 units tall)
 * - Head, neck, torso, distinct arms, hands, legs, boots
 * - Ancient explorer coat, dark trousers, worn leather
 * - Procedural walking animation with realistic stride
 * - Grounded contact shadow
 */

import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { gridToWorld } from './coordinateSystem';

const ORB_Y = 0; // Ground level
const MOVE_SPEED = 6.0; // Constant cells per second
const BUMP_LERP_SPEED = 14;
const BUMP_DISTANCE = 0.15;

export default function PlayerOrb3D({
  pos,
  isMoving = false,
  blockedBump = null,
  playerLightColor = 0xffc373, // Warm lantern light
  playerLightIntensity = 0.5, // Subtle realistic lighting
  playerLightDistance = 4.5,
  reducedMotion = false,
  visualPosRef = null,
}) {
  const groupRef = useRef();
  const characterRef = useRef();
  const bodyGroupRef = useRef();
  const lightRef = useRef();
  
  // Animation refs
  const leftLegRef = useRef();
  const rightLegRef = useRef();
  const leftArmRef = useRef();
  const rightArmRef = useRef();
  const headRef = useRef();

  const currentPos = useRef(new THREE.Vector3(pos.x, ORB_Y, pos.y));
  const bumpOffset = useRef(new THREE.Vector3(0, 0, 0));
  const bumpTarget = useRef(new THREE.Vector3(0, 0, 0));
  const initialized = useRef(false);
  const facingAngleRef = useRef(0);
  
  const posQueue = useRef([]);
  const lastPosProp = useRef({ x: pos.x, y: pos.y });

  useEffect(() => {
    if (pos.x !== lastPosProp.current.x || pos.y !== lastPosProp.current.y) {
      posQueue.current.push({ x: pos.x, y: pos.y });
      lastPosProp.current = { x: pos.x, y: pos.y };
    }
  }, [pos.x, pos.y]);

  // --- REALISTIC MATERIALS ---
  const matCoat = useMemo(() => new THREE.MeshStandardMaterial({ color: 0x3d4a3a, roughness: 0.95, metalness: 0.02 }), []); // Weathered forest/sage coat
  const matPants = useMemo(() => new THREE.MeshStandardMaterial({ color: 0x222422, roughness: 0.9, metalness: 0.05 }), []); // Dark charcoal trousers
  const matLeather = useMemo(() => new THREE.MeshStandardMaterial({ color: 0x382a1d, roughness: 0.85, metalness: 0.1 }), []); // Aged brown leather (boots, belt)
  const matSkin = useMemo(() => new THREE.MeshStandardMaterial({ color: 0xb59a85, roughness: 0.6, metalness: 0.1 }), []); // Natural skin tone
  const matHood = useMemo(() => new THREE.MeshStandardMaterial({ color: 0x242220, roughness: 0.95, metalness: 0.02 }), []); // Dark cloth hood
  const matLantern = useMemo(() => new THREE.MeshStandardMaterial({ color: 0x1a1a1a, metalness: 0.8, roughness: 0.4 }), []); // Dark metal frame
  const matGlow = useMemo(() => new THREE.MeshStandardMaterial({ color: 0xffd580, emissive: 0xd67622, emissiveIntensity: 1.5 }), []); // Lantern core

  // Contact Shadow Material
  const matShadow = useMemo(() => new THREE.MeshBasicMaterial({ 
    color: 0x000000, 
    transparent: true, 
    opacity: 0.5, 
    depthWrite: false 
  }), []);

  // --- REALISTIC PROPORTION GEOMETRIES ---
  // Total Height: ~1.2 units
  const geomTorso = useMemo(() => new THREE.BoxGeometry(0.32, 0.42, 0.2), []); // Human torso
  const geomCoatSkirt = useMemo(() => new THREE.CylinderGeometry(0.18, 0.22, 0.2, 8), []); // Bottom of coat
  const geomBelt = useMemo(() => new THREE.BoxGeometry(0.33, 0.06, 0.21), []); // Waist belt
  const geomHead = useMemo(() => new THREE.SphereGeometry(0.11, 16, 16), []); // Human head
  const geomNeck = useMemo(() => new THREE.CylinderGeometry(0.04, 0.05, 0.08, 8), []); // Neck
  const geomHood = useMemo(() => new THREE.BoxGeometry(0.24, 0.26, 0.24), []); // Outer hood
  
  // Limbs (Pivoted at joints)
  const geomLeg = useMemo(() => new THREE.BoxGeometry(0.12, 0.55, 0.12), []); // Leg
  const geomBoot = useMemo(() => new THREE.BoxGeometry(0.13, 0.12, 0.18), []); // Boot
  const geomArm = useMemo(() => new THREE.BoxGeometry(0.09, 0.48, 0.09), []); // Arm
  const geomHand = useMemo(() => new THREE.BoxGeometry(0.07, 0.09, 0.07), []); // Hand
  
  // Accessories
  const geomPouch = useMemo(() => new THREE.BoxGeometry(0.1, 0.12, 0.08), []); // Belt pouch
  const geomLanternFrame = useMemo(() => new THREE.CylinderGeometry(0.04, 0.05, 0.12, 6), []); 
  const geomLanternCore = useMemo(() => new THREE.SphereGeometry(0.03, 8, 8), []); 
  const geomShadow = useMemo(() => new THREE.PlaneGeometry(0.8, 0.8), []);

  useEffect(() => {
    if (blockedBump && !reducedMotion) {
      bumpTarget.current.set(
        blockedBump.dx * BUMP_DISTANCE,
        0,
        blockedBump.dy * BUMP_DISTANCE
      );
      const angle = Math.atan2(blockedBump.dx, blockedBump.dy);
      facingAngleRef.current = angle;
    }
  }, [blockedBump, reducedMotion]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    // Movement Interpolation
    let targetX = pos.x;
    let targetZ = pos.y;
    let speedMult = 1.0;

    if (posQueue.current.length > 0) {
      const nextTarget = posQueue.current[0];
      targetX = nextTarget.x;
      targetZ = nextTarget.y;
      speedMult = 1.0 + (posQueue.current.length - 1) * 0.5; // catch up faster if falling behind
      
      const distToNext = Math.hypot(targetX - currentPos.current.x, targetZ - currentPos.current.z);
      if (distToNext < 0.05) {
        posQueue.current.shift(); // Reached intermediate target
        if (posQueue.current.length > 0) {
           targetX = posQueue.current[0].x;
           targetZ = posQueue.current[0].y;
        }
      }
    }

    if (!initialized.current) {
      currentPos.current.set(targetX, ORB_Y, targetZ);
      initialized.current = true;
    } else {
      const dx = targetX - currentPos.current.x;
      const dz = targetZ - currentPos.current.z;
      
      const dist = Math.sqrt(dx * dx + dz * dz);
      
      if (dist > 0.001) {
        // Face movement direction
        const angle = Math.atan2(dx, dz);
        facingAngleRef.current = angle;

        if (reducedMotion) {
          // If reduced motion, jump directly to final position and clear queue
          currentPos.current.set(pos.x, ORB_Y, pos.y);
          posQueue.current = [];
        } else {
          currentPos.current.x = THREE.MathUtils.damp(currentPos.current.x, targetX, 18 * speedMult, delta);
          currentPos.current.z = THREE.MathUtils.damp(currentPos.current.z, targetZ, 18 * speedMult, delta);
        }
      }
    }

    // Bump Interpolation
    if (!reducedMotion) {
      bumpOffset.current.lerp(bumpTarget.current, BUMP_LERP_SPEED * delta);
      if (bumpTarget.current.lengthSq() > 0.0001 && bumpOffset.current.distanceTo(bumpTarget.current) < 0.01) {
        bumpTarget.current.set(0, 0, 0); // Return
      }
    }

    // Apply Position
    const logicalX = currentPos.current.x + bumpOffset.current.x;
    const logicalZ = currentPos.current.z + bumpOffset.current.z;
    const wPos = gridToWorld(logicalX, logicalZ);
    groupRef.current.position.set(wPos.x, wPos.y + ORB_Y, wPos.z);
    
    if (visualPosRef) {
      visualPosRef.current.set(logicalX, logicalZ, 0);
    }

    // --- CHARACTER ROTATION & ANIMATION ---
    if (characterRef.current && bodyGroupRef.current) {
      let currentRotation = characterRef.current.rotation.y;
      
      // Handle rotation wrap-around smoothly
      let diff = facingAngleRef.current - currentRotation;
      while (diff < -Math.PI) diff += Math.PI * 2;
      while (diff > Math.PI) diff -= Math.PI * 2;
      
      characterRef.current.rotation.y += diff * 10 * delta;

      const time = state.clock.getElapsedTime();
      
      if (isMoving && !reducedMotion) {
        const walkCycle = time * 10; // Realistic walking cadence
        
        // Torso & head natural walking bob
        bodyGroupRef.current.position.y = Math.abs(Math.sin(walkCycle)) * 0.04;
        
        // Leg swinging (opposite phases)
        if (leftLegRef.current && rightLegRef.current) {
          leftLegRef.current.rotation.x = Math.sin(walkCycle) * 0.55;
          rightLegRef.current.rotation.x = Math.sin(walkCycle + Math.PI) * 0.55;
        }
        
        // Arm swinging (counter to legs)
        if (leftArmRef.current && rightArmRef.current) {
          leftArmRef.current.rotation.x = Math.sin(walkCycle + Math.PI) * 0.45;
          rightArmRef.current.rotation.x = Math.sin(walkCycle) * 0.45;
        }

        // Slight head tilt towards movement
        if (headRef.current) headRef.current.rotation.y = Math.sin(walkCycle * 0.5) * 0.1;

      } else {
        // Idle breathing and settling
        bodyGroupRef.current.position.y = Math.sin(time * 1.5) * 0.015; // Subtle chest rise
        
        // Smooth return to neutral stance
        if (leftLegRef.current && rightLegRef.current) {
          leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, 0, 10 * delta);
          rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, 0, 10 * delta);
        }
        if (leftArmRef.current && rightArmRef.current) {
          leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, 0.05, 10 * delta); // slightly forward arms
          rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, 0.05, 10 * delta);
        }
        if (headRef.current) {
          headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, 0, 8 * delta);
        }
      }
    }
  });

  return (
    <group ref={groupRef}>
      
      {/* Soft Contact Shadow beneath the player */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} material={matShadow} geometry={geomShadow} />

      {/* Realistic Human Character Assembly */}
      <group ref={characterRef}>
        <group ref={bodyGroupRef}>
          
          {/* TORSO & COAT */}
          <group position={[0, 0.76, 0]}>
            {/* Chest */}
            <mesh castShadow receiveShadow material={matCoat} geometry={geomTorso} />
            {/* Belt */}
            <mesh position={[0, -0.21, 0]} castShadow receiveShadow material={matLeather} geometry={geomBelt} />
            {/* Pouch */}
            <mesh position={[0.12, -0.21, 0.11]} castShadow receiveShadow material={matLeather} geometry={geomPouch} />
            {/* Lower Coat Skirt */}
            <mesh position={[0, -0.32, 0]} castShadow receiveShadow material={matCoat} geometry={geomCoatSkirt} />
          </group>

          {/* HEAD & NECK */}
          <group ref={headRef} position={[0, 0.98, 0]}>
            {/* Neck */}
            <mesh position={[0, 0.03, 0]} castShadow receiveShadow material={matSkin} geometry={geomNeck} />
            {/* Face */}
            <mesh position={[0, 0.14, 0.03]} castShadow receiveShadow material={matSkin} geometry={geomHead} />
            {/* Hood Frame */}
            <mesh position={[0, 0.16, -0.01]} castShadow receiveShadow material={matHood} geometry={geomHood} />
          </group>

          {/* LEFT ARM (Pivot at Shoulder) */}
          <group ref={leftArmRef} position={[-0.2, 0.92, 0]}>
            {/* Arm Box */}
            <mesh position={[0, -0.24, 0]} castShadow receiveShadow material={matCoat} geometry={geomArm} />
            {/* Hand */}
            <mesh position={[0, -0.52, 0]} castShadow receiveShadow material={matSkin} geometry={geomHand} />
          </group>

          {/* RIGHT ARM (Pivot at Shoulder) */}
          <group ref={rightArmRef} position={[0.2, 0.92, 0]}>
            {/* Arm Box */}
            <mesh position={[0, -0.24, 0]} castShadow receiveShadow material={matCoat} geometry={geomArm} />
            {/* Hand */}
            <mesh position={[0, -0.52, 0]} castShadow receiveShadow material={matSkin} geometry={geomHand} />
            
            {/* Lantern held in right hand */}
            <group position={[0, -0.62, 0.05]}>
              <mesh castShadow material={matLantern} geometry={geomLanternFrame} />
              <mesh material={matGlow} geometry={geomLanternCore} />
              <pointLight
                ref={lightRef}
                color={playerLightColor}
                intensity={playerLightIntensity}
                distance={playerLightDistance}
                decay={2}
                castShadow
                shadow-mapSize={[512, 512]}
                shadow-bias={-0.005}
              />
            </group>
          </group>

          {/* LEFT LEG (Pivot at Hip) */}
          <group ref={leftLegRef} position={[-0.09, 0.55, 0]}>
            {/* Thigh & Calf */}
            <mesh position={[0, -0.275, 0]} castShadow receiveShadow material={matPants} geometry={geomLeg} />
            {/* Boot */}
            <mesh position={[0, -0.49, 0.03]} castShadow receiveShadow material={matLeather} geometry={geomBoot} />
          </group>

          {/* RIGHT LEG (Pivot at Hip) */}
          <group ref={rightLegRef} position={[0.09, 0.55, 0]}>
            {/* Thigh & Calf */}
            <mesh position={[0, -0.275, 0]} castShadow receiveShadow material={matPants} geometry={geomLeg} />
            {/* Boot */}
            <mesh position={[0, -0.49, 0.03]} castShadow receiveShadow material={matLeather} geometry={geomBoot} />
          </group>

        </group>
      </group>

    </group>
  );
}
