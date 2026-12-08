/**
 * TreasureRenderer3D.jsx — SmartMaze Ancient Relic / Treasure 3D Object
 * 
 * Renders an ancient weathered chest/relic atop a stone pedestal.
 * Visual concept:
 * - Worn stone & antique dark wood
 * - Hammered bronze / antique metal details
 * - Restrained warm amber light & subtle breathing glow
 * - State: AVAILABLE (closed with glowing core) vs STOLEN (opened, dim ember)
 */

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Shared Geometries
const plinthGeom = new THREE.CylinderGeometry(0.38, 0.45, 0.16, 8);
const chestBaseGeom = new THREE.BoxGeometry(0.48, 0.28, 0.34);
const chestLidGeom = new THREE.CylinderGeometry(0.18, 0.18, 0.48, 12, 1, false, 0, Math.PI);
const bronzeBandGeom = new THREE.BoxGeometry(0.5, 0.3, 0.05);
const relicCoreGeom = new THREE.OctahedronGeometry(0.12, 0);

// Shared Materials
const plinthMat = new THREE.MeshStandardMaterial({
  color: 0x3d3830,
  roughness: 0.9,
  metalness: 0.1,
});

const chestWoodMat = new THREE.MeshStandardMaterial({
  color: 0x2e241c, // dark weathered timber
  roughness: 0.85,
  metalness: 0.05,
});

const bronzeTrimMat = new THREE.MeshStandardMaterial({
  color: 0x7a6344, // antique hammered bronze
  roughness: 0.45,
  metalness: 0.7,
});

const relicAmberGlowMat = new THREE.MeshStandardMaterial({
  color: 0xe69a2e,
  emissive: 0xd98218,
  emissiveIntensity: 0.9,
  roughness: 0.2,
  metalness: 0.4,
});

const relicDimMat = new THREE.MeshStandardMaterial({
  color: 0x42382e,
  roughness: 0.9,
  metalness: 0.2,
});

export default function TreasureRenderer3D({ position, isStolen = false }) {
  const lightRef = useRef();
  const lidRef = useRef();
  const coreRef = useRef();

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (!isStolen) {
      if (lightRef.current) {
        lightRef.current.intensity = 1.2 + Math.sin(t * 2.5) * 0.35;
      }
      if (coreRef.current) {
        coreRef.current.rotation.y = t * 0.8;
        coreRef.current.position.y = 0.22 + Math.sin(t * 2.0) * 0.02;
      }
    }
  });

  if (!position || position.x < 0 || position.y < 0) return null;

  return (
    <group position={[position.x, 0, position.y]}>
      {/* Stone Pedestal Plinth */}
      <mesh geometry={plinthGeom} material={plinthMat} position={[0, 0.08, 0]} receiveShadow castShadow />

      {/* Antique Chest Body */}
      <mesh geometry={chestBaseGeom} material={chestWoodMat} position={[0, 0.25, 0]} castShadow receiveShadow />

      {/* Bronze Band Corner Accents */}
      <mesh geometry={bronzeBandGeom} material={bronzeTrimMat} position={[0, 0.25, 0]} castShadow />
      <mesh geometry={bronzeBandGeom} material={bronzeTrimMat} position={[0, 0.25, 0]} rotation={[0, Math.PI / 2, 0]} castShadow />

      {/* Chest Lid — Closed if AVAILABLE, Swung back if STOLEN */}
      <group position={[0, 0.38, -0.15]}>
        <group
          ref={lidRef}
          rotation={[isStolen ? -Math.PI * 0.55 : 0, 0, 0]}
        >
          <mesh
            geometry={chestLidGeom}
            material={chestWoodMat}
            position={[0, 0, 0.15]}
            rotation={[0, 0, Math.PI / 2]}
            castShadow
          />
        </group>
      </group>

      {/* Inner Glowing Ancient Relic */}
      {!isStolen ? (
        <>
          <group ref={coreRef} position={[0, 0.22, 0]}>
            <mesh geometry={relicCoreGeom} material={relicAmberGlowMat} />
          </group>
          <pointLight
            ref={lightRef}
            color={0xe69a2e}
            intensity={1.2}
            distance={4.5}
            position={[0, 0.45, 0]}
          />
        </>
      ) : (
        <mesh
          geometry={relicCoreGeom}
          material={relicDimMat}
          position={[0, 0.18, 0]}
          scale={[0.7, 0.7, 0.7]}
        />
      )}
    </group>
  );
}
