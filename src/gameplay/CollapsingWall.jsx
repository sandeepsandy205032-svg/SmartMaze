import React, { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const WALL_HEIGHT = 1.0;
const DURATION = 1.8; // seconds
const defaultWallGeometry = new THREE.BoxGeometry(1.0, WALL_HEIGHT, 1.0);

export default function CollapsingWall({ position, isActivated, materials, wallGeometry }) {
  const [animationState, setAnimationState] = useState('open'); // 'open', 'collapsing', 'closed'
  const timeRef = useRef(0);
  
  // We will animate several blocks falling.
  // We can just use an InstancedMesh or simple Group of meshes. A group of 8-10 blocks is fine for performance.
  const groupRef = useRef();
  
  const blocks = useRef(
    Array.from({ length: 12 }).map((_, i) => {
      // random initial positions slightly above ceiling
      const size = 0.25 + Math.random() * 0.25;
      const x = (Math.random() - 0.5) * 0.8;
      const z = (Math.random() - 0.5) * 0.8;
      // Start them high up
      const startY = WALL_HEIGHT + 1.0 + Math.random() * 1.5;
      // End position (pile of rubble)
      const endY = (size / 2) + Math.random() * 0.3;
      const delay = Math.random() * 0.5 + 0.2; // Start falling after 0.2 - 0.7s
      return {
        x, z, startY, endY, delay, size,
        rotationSpeed: (Math.random() - 0.5) * 10,
        ref: React.createRef()
      };
    })
  );

  useEffect(() => {
    if (isActivated && animationState === 'open') {
      setAnimationState('collapsing');
      timeRef.current = 0;
    } else if (!isActivated && animationState !== 'open') {
      setAnimationState('open');
      timeRef.current = 0;
    }
  }, [isActivated, animationState]);

  useFrame((state, delta) => {
    if (animationState === 'collapsing') {
      timeRef.current += delta;
      const t = timeRef.current;
      
      let allSettled = true;
      
      blocks.current.forEach(block => {
        if (!block.ref.current) return;
        
        if (t < block.delay) {
          // Subtle shake before falling
          block.ref.current.position.y = block.startY + (Math.random() - 0.5) * 0.05;
          allSettled = false;
        } else {
          // Falling physics
          const fallTime = t - block.delay;
          const gravity = 9.8;
          let currentY = block.startY - 0.5 * gravity * fallTime * fallTime;
          
          if (currentY <= block.endY) {
            currentY = block.endY;
            // bounce once or just settle
          } else {
            allSettled = false;
            block.ref.current.rotation.x += block.rotationSpeed * delta;
            block.ref.current.rotation.y += block.rotationSpeed * delta;
          }
          block.ref.current.position.y = currentY;
        }
      });
      
      // Screen shake could be added here by dispatching an event, but the prompt says 
      // "Camera shake must be restrained. NO excessive shaking." Visual feedback is enough.
      
      if (t >= DURATION || allSettled) {
        setAnimationState('closed');
      }
    }
  });

  if (animationState === 'open') {
    return null; // Empty passage
  }

  return (
    <group position={[position.x, 0, position.y]} ref={groupRef}>
      {animationState === 'closed' && (
        // When fully collapsed, just render the single solid wall block to save draw calls
        <mesh geometry={wallGeometry || defaultWallGeometry} material={materials.wall} position={[0, WALL_HEIGHT / 2, 0]} castShadow receiveShadow />
      )}
      
      {animationState === 'collapsing' && blocks.current.map((block, i) => (
        <mesh 
          key={i} 
          ref={block.ref} 
          position={[block.x, block.startY, block.z]} 
          material={materials.wall} 
          castShadow 
          receiveShadow
        >
          <boxGeometry args={[block.size, block.size, block.size]} />
        </mesh>
      ))}
    </group>
  );
}
