import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { sceneState } from '../utils/sceneState';

export default function ExperienceWorld({ position = [0, 0, -72] }) {
  const spineRef = useRef();
  const hub1Ref = useRef();
  const hub2Ref = useRef();

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const motion = sceneState.reducedMotion ? 0.15 : 1;

    if (spineRef.current) {
      spineRef.current.rotation.z = -0.18 + Math.sin(t * 0.35) * 0.03 * motion;
    }
    if (hub1Ref.current) {
      hub1Ref.current.rotation.y += dt * 0.45 * motion;
      hub1Ref.current.rotation.x += dt * 0.2 * motion;
    }
    if (hub2Ref.current) {
      hub2Ref.current.rotation.y -= dt * 0.4 * motion;
      hub2Ref.current.rotation.z += dt * 0.18 * motion;
    }
  });

  return (
    <group position={position}>
      {/* Floating diagonal timeline spine */}
      <group ref={spineRef} rotation={[0, 0, -0.18]}>
        <mesh>
          <cylinderGeometry args={[0.028, 0.028, 12, 12]} />
          <meshBasicMaterial color="#76C7FF" transparent opacity={0.68} />
        </mesh>
        <mesh>
          <cylinderGeometry args={[0.09, 0.09, 12, 12]} />
          <meshBasicMaterial color="#2979FF" transparent opacity={0.14} />
        </mesh>

        {/* Milestone Node 01 — Global Youth Summit */}
        <group position={[0, 2.2, 0.4]}>
          <group ref={hub1Ref}>
            <mesh>
              <octahedronGeometry args={[0.42, 0]} />
              <meshStandardMaterial
                color="#F5F8FF"
                emissive="#2979FF"
                emissiveIntensity={1.4}
              />
            </mesh>
            <mesh>
              <torusGeometry args={[0.92, 0.02, 12, 48]} />
              <meshBasicMaterial color="#76C7FF" transparent opacity={0.75} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[1.25, 0.012, 12, 48]} />
              <meshBasicMaterial color="#2979FF" transparent opacity={0.45} />
            </mesh>
          </group>
        </group>

        {/* Milestone Node 02 — Illuminate IIT Bombay × Ignitrons */}
        <group position={[0, -2.0, -0.4]}>
          <group ref={hub2Ref}>
            <mesh>
              <icosahedronGeometry args={[0.44, 0]} />
              <meshStandardMaterial
                color="#F5F8FF"
                emissive="#2979FF"
                emissiveIntensity={1.4}
              />
            </mesh>
            <mesh rotation={[0.5, 0.2, 0]}>
              <torusGeometry args={[0.98, 0.02, 12, 48]} />
              <meshBasicMaterial color="#76C7FF" transparent opacity={0.75} />
            </mesh>
            <mesh rotation={[-0.6, 0.8, 0]}>
              <torusGeometry args={[1.38, 0.012, 12, 48]} />
              <meshBasicMaterial color="#2979FF" transparent opacity={0.42} />
            </mesh>
          </group>
        </group>
      </group>

      {/* Architectural glass backdrop frames */}
      {[-3.8, 3.8].map((x, idx) => (
        <mesh
          key={idx}
          position={[x, idx === 0 ? -0.6 : 0.8, -2.5]}
          rotation={[0, idx === 0 ? 0.35 : -0.35, 0]}
        >
          <planeGeometry args={[2.6, 4.4]} />
          <meshPhysicalMaterial
            color="#0B1F3E"
            transparent
            opacity={0.18}
            roughness={0.2}
            metalness={0.6}
          />
        </mesh>
      ))}
    </group>
  );
}
