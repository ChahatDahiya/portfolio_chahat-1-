import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SKILL_CLUSTERS } from '../data/portfolio';
import { sceneState } from '../utils/sceneState';

const CLUSTER_POSITIONS = [
  [-3.8, 1.85, -1.2], // Programming
  [-0.2, 2.15, -2.0], // Data Analysis
  [3.65, 1.5, -1.1], // Visualisation
  [-2.5, -1.65, -0.4], // Tools
  [2.55, -1.4, -0.6], // Core Strengths
];

function SkillClusterNode({ cluster, pos, index }) {
  const ref = useRef();

  const localPts = useMemo(() => {
    const count = Math.max(4, cluster.skills.length);
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2;
      const r = 0.62 + (i % 2) * 0.28;
      return new THREE.Vector3(Math.cos(angle) * r, Math.sin(angle) * r * 0.72, (i % 3 - 1) * 0.35);
    });
  }, [cluster.skills.length]);

  const edgeGeo = useMemo(() => {
    const arr = [];
    for (let i = 0; i < localPts.length; i++) {
      arr.push(0, 0, 0, localPts[i].x, localPts[i].y, localPts[i].z);
      const next = localPts[(i + 1) % localPts.length];
      arr.push(localPts[i].x, localPts[i].y, localPts[i].z, next.x, next.y, next.z);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
    return g;
  }, [localPts]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const motion = sceneState.reducedMotion ? 0.15 : 1;
    const selected = sceneState.activeSkillCluster === cluster.id;
    const dimmed = sceneState.activeSkillCluster && !selected;

    if (ref.current) {
      ref.current.rotation.y += dt * (selected ? 0.42 : 0.14) * motion;
      ref.current.position.y = pos[1] + Math.sin(t * 0.7 + index * 1.4) * 0.12 * motion;
      const targetScale = selected ? 1.32 : dimmed ? 0.85 : 1.0;
      ref.current.scale.setScalar(
        THREE.MathUtils.lerp(ref.current.scale.x, targetScale, 0.08)
      );
    }
  });

  return (
    <group ref={ref} position={pos}>
      {/* Central star */}
      <mesh>
        <octahedronGeometry args={[0.24, 0]} />
        <meshStandardMaterial
          color="#F5F8FF"
          emissive={cluster.color}
          emissiveIntensity={1.6}
        />
      </mesh>
      <lineSegments geometry={edgeGeo}>
        <lineBasicMaterial color={cluster.color} transparent opacity={0.5} />
      </lineSegments>
      {localPts.map((pt, i) => (
        <mesh key={i} position={pt}>
          <sphereGeometry args={[0.075, 10, 10]} />
          <meshBasicMaterial color={i % 2 === 0 ? '#F5F8FF' : cluster.color} />
        </mesh>
      ))}
    </group>
  );
}

export default function SkillsWorld({ position = [0, 0, -124] }) {
  const bridgeGeo = useMemo(() => {
    const arr = [];
    for (let i = 0; i < CLUSTER_POSITIONS.length; i++) {
      const a = CLUSTER_POSITIONS[i];
      const b = CLUSTER_POSITIONS[(i + 1) % CLUSTER_POSITIONS.length];
      arr.push(a[0], a[1], a[2], b[0], b[1], b[2]);
    }
    arr.push(
      CLUSTER_POSITIONS[0][0],
      CLUSTER_POSITIONS[0][1],
      CLUSTER_POSITIONS[0][2],
      CLUSTER_POSITIONS[4][0],
      CLUSTER_POSITIONS[4][1],
      CLUSTER_POSITIONS[4][2]
    );
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
    return g;
  }, []);

  return (
    <group position={position}>
      <lineSegments geometry={bridgeGeo}>
        <lineBasicMaterial color="#2979FF" transparent opacity={0.28} />
      </lineSegments>
      {SKILL_CLUSTERS.map((cluster, idx) => (
        <SkillClusterNode
          key={cluster.id}
          cluster={cluster}
          pos={CLUSTER_POSITIONS[idx]}
          index={idx}
        />
      ))}
    </group>
  );
}
