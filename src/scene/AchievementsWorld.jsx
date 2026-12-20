import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { sceneState } from '../utils/sceneState';

export default function AchievementsWorld({ position = [0, 0, -110] }) {
  const arcRef = useRef();

  const edgeGeo = useMemo(() => {
    const g = new THREE.BoxGeometry(1.38, 2.05, 0.08);
    const e = new THREE.EdgesGeometry(g);
    g.dispose();
    return e;
  }, []);

  const monoliths = useMemo(
    () => [
      { pos: [-4.4, 0.65, -1.8], rot: [0.05, 0.42, -0.04] },
      { pos: [-2.2, -0.45, -0.5], rot: [-0.04, 0.24, 0.02] },
      { pos: [0, 0.75, 0.2], rot: [0.06, 0, 0] },
      { pos: [2.25, -0.4, -0.55], rot: [-0.03, -0.24, -0.02] },
      { pos: [4.45, 0.6, -1.9], rot: [0.04, -0.42, 0.04] },
    ],
    []
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const motion = sceneState.reducedMotion ? 0.12 : 1;
    if (!arcRef.current) return;
    arcRef.current.children.forEach((child, idx) => {
      child.position.y = monoliths[idx].pos[1] + Math.sin(t * 0.75 + idx * 1.1) * 0.16 * motion;
    });
  });

  return (
    <group position={position}>
      <group ref={arcRef}>
        {monoliths.map((m, idx) => (
          <group key={idx} position={m.pos} rotation={m.rot}>
            {/* Translucent crystal credential monolith */}
            <mesh>
              <boxGeometry args={[1.38, 2.05, 0.08]} />
              <meshPhysicalMaterial
                color="#08152B"
                emissive={idx < 2 ? '#2979FF' : '#102746'}
                emissiveIntensity={idx < 2 ? 0.36 : 0.2}
                metalness={0.45}
                roughness={0.14}
                transparent
                opacity={0.42}
                clearcoat={1}
              />
            </mesh>
            {/* Glowing blue edge frame */}
            <lineSegments geometry={edgeGeo}>
              <lineBasicMaterial
                color={idx < 2 ? '#76C7FF' : '#2979FF'}
                transparent
                opacity={idx < 2 ? 0.85 : 0.58}
              />
            </lineSegments>
            {/* Inner accent light crest */}
            <mesh position={[0, 0.62, 0.05]}>
              <planeGeometry args={[0.72, 0.03]} />
              <meshBasicMaterial color="#76C7FF" transparent opacity={0.8} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
