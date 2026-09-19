/**
 * PlayerOrb3D.jsx — SmartMaze 3D Player Sphere
 *
 * A genuine Three.js SphereGeometry player orb with:
 * - ivory/sand body material
 * - restrained antique amber illumination (attached point light)
 * - subtle breathing scale animation
 * - subtle Y-axis rotation
 * - smooth interpolation between C++ WASM grid positions
 * - blocked-move bump feedback
 * - shadow casting
 * - prefers-reduced-motion support
 *
 * CRITICAL: The target position always comes from C++ WASM via props.
 * This component only animates the VISUAL interpolation.
 */

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const ORB_RADIUS = 0.32;
const ORB_Y = 0.42; // Float above floor
const MOVE_LERP_SPEED = 8;
const BUMP_LERP_SPEED = 14;
const BUMP_DISTANCE = 0.12;
const BREATHE_SPEED = 0.8;
const BREATHE_AMOUNT = 0.03;
const ROTATE_SPEED = 0.3;

export default function PlayerOrb3D({
  pos,
  isMoving = false,
  blockedBump = null,
  playerLightColor = 0xc89f65,
  playerLightIntensity = 0.8,
  playerLightDistance = 6,
  reducedMotion = false,
}) {
  const groupRef = useRef();
  const meshRef = useRef();
  const lightRef = useRef();
  const currentPos = useRef(new THREE.Vector3(pos.x, ORB_Y, pos.y));
  const bumpOffset = useRef(new THREE.Vector3(0, 0, 0));
  const bumpTarget = useRef(new THREE.Vector3(0, 0, 0));
  const initialized = useRef(false);

  // Shared geometry & material (created once)
  const geometry = useMemo(() => new THREE.SphereGeometry(ORB_RADIUS, 32, 24), []);
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: 0xf4f2eb, // soft ivory
        roughness: 0.35,
        metalness: 0.08,
        emissive: 0xc89f65, // antique amber core glow
        emissiveIntensity: 0.15,
      }),
    []
  );

  // Halo ring geometry (subtle rotating ring)
  const ringGeometry = useMemo(() => new THREE.TorusGeometry(ORB_RADIUS + 0.06, 0.012, 8, 32), []);
  const ringMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: 0xe8ba7a,
        emissive: 0xe8ba7a,
        emissiveIntensity: 0.3,
        transparent: true,
        opacity: 0.5,
        roughness: 0.5,
        metalness: 0.2,
      }),
    []
  );

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const dt = Math.min(delta, 0.1);

    // Target world position from C++ WASM grid coordinates
    const targetX = pos.x;
    const targetZ = pos.y; // Grid Y → World Z

    if (!initialized.current) {
      currentPos.current.set(targetX, ORB_Y, targetZ);
      groupRef.current.position.copy(currentPos.current);
      initialized.current = true;
      return;
    }

    // Handle blocked bump
    if (blockedBump) {
      // Bump direction: dx maps to world X, dy maps to world Z
      bumpTarget.current.set(
        (blockedBump.dx > 0 ? 1 : blockedBump.dx < 0 ? -1 : 0) * BUMP_DISTANCE,
        0,
        (blockedBump.dy > 0 ? 1 : blockedBump.dy < 0 ? -1 : 0) * BUMP_DISTANCE
      );
    } else {
      bumpTarget.current.set(0, 0, 0);
    }
    bumpOffset.current.lerp(bumpTarget.current, 1 - Math.exp(-BUMP_LERP_SPEED * dt));

    // Smooth interpolation toward WASM authoritative position
    if (reducedMotion) {
      currentPos.current.set(targetX, ORB_Y, targetZ);
    } else {
      const lerpFactor = 1 - Math.exp(-MOVE_LERP_SPEED * dt);
      currentPos.current.x += (targetX - currentPos.current.x) * lerpFactor;
      currentPos.current.z += (targetZ - currentPos.current.z) * lerpFactor;
      currentPos.current.y = ORB_Y;
    }

    // Apply position + bump
    groupRef.current.position.set(
      currentPos.current.x + bumpOffset.current.x,
      currentPos.current.y,
      currentPos.current.z + bumpOffset.current.z
    );

    // Breathing animation (subtle scale pulse)
    if (!reducedMotion && meshRef.current) {
      const breathe = 1 + Math.sin(performance.now() * 0.001 * BREATHE_SPEED * Math.PI * 2) * BREATHE_AMOUNT;
      meshRef.current.scale.setScalar(isMoving ? breathe * 1.06 : breathe);

      // Subtle Y rotation
      meshRef.current.rotation.y += ROTATE_SPEED * dt;
    }

    // Dynamic emissive intensity when moving
    if (material) {
      material.emissiveIntensity = isMoving ? 0.3 : 0.15;
    }

    // Point light intensity responds to movement
    if (lightRef.current) {
      lightRef.current.intensity = isMoving
        ? playerLightIntensity * 1.3
        : playerLightIntensity;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Main orb sphere */}
      <mesh
        ref={meshRef}
        geometry={geometry}
        material={material}
        castShadow
      />

      {/* Subtle rotating energy ring */}
      {!reducedMotion && (
        <mesh
          geometry={ringGeometry}
          material={ringMaterial}
          rotation={[Math.PI / 2, 0, 0]}
        />
      )}

      {/* Attached player illumination point light */}
      <pointLight
        ref={lightRef}
        color={playerLightColor}
        intensity={playerLightIntensity}
        distance={playerLightDistance}
        decay={2}
        castShadow={false}
        position={[0, 0.5, 0]}
      />
    </group>
  );
}
