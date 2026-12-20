import React, { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { sceneState } from '../utils/sceneState';

/**
 * Generates thin, delicate branching electric-blue lightning segments.
 * Signature transition accent triggered briefly when crossing section boundaries.
 */
function buildBranchingBolt(seed, start, end, segments = 10) {
  const rand = (n) => {
    const x = Math.sin(seed * 127.1 + n * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };

  const pts = [];
  const main = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const p = new THREE.Vector3().lerpVectors(start, end, t);
    if (i > 0 && i < segments) {
      p.x += (rand(i * 3) - 0.5) * 0.85;
      p.y += (rand(i * 3 + 1) - 0.5) * 0.65;
      p.z += (rand(i * 3 + 2) - 0.5) * 0.35;
    }
    main.push(p);
  }
  for (let i = 0; i < main.length - 1; i++) {
    pts.push(main[i].x, main[i].y, main[i].z, main[i + 1].x, main[i + 1].y, main[i + 1].z);
  }

  // 2 thin sub-branches for authentic electrical pattern
  [3, 6].forEach((idx, b) => {
    const origin = main[idx];
    const dir = new THREE.Vector3(
      (rand(b * 19 + 1) - 0.5) * 1.4,
      (rand(b * 19 + 2) - 0.5) * 1.1,
      (rand(b * 19 + 3) - 0.5) * 0.3
    );
    const mid = origin.clone().addScaledVector(dir, 0.55).add(new THREE.Vector3(0.1, -0.15, 0));
    const tip = origin.clone().add(dir);
    pts.push(origin.x, origin.y, origin.z, mid.x, mid.y, mid.z);
    pts.push(mid.x, mid.y, mid.z, tip.x, tip.y, tip.z);
  });

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  return geo;
}

export default function LightningTransitions() {
  const { camera } = useThree();
  const groupRef = useRef();
  const lightRef = useRef();
  const matRefs = useRef([]);
  const forwardVec = useMemo(() => new THREE.Vector3(), []);

  const boltGeos = useMemo(() => {
    return [
      buildBranchingBolt(1.3, new THREE.Vector3(-4.2, 2.2, 0), new THREE.Vector3(-1.3, 0.4, 0)),
      buildBranchingBolt(4.7, new THREE.Vector3(4.1, -1.6, 0), new THREE.Vector3(1.1, 0.3, 0)),
      buildBranchingBolt(9.2, new THREE.Vector3(-2.6, -2.5, 0), new THREE.Vector3(0.4, -0.6, 0)),
    ];
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (sceneState.reducedMotion) {
      sceneState.lightningPulse = 0;
    } else if (sceneState.lightningPulse > 0) {
      sceneState.lightningPulse = Math.max(0, sceneState.lightningPulse - dt * 2.2);
    }

    const intensity = sceneState.lightningPulse;

    if (groupRef.current) {
      // Position delicately ahead of camera along its forward direction
      forwardVec.set(0, 0, -1).applyQuaternion(camera.quaternion);
      groupRef.current.position.copy(camera.position).addScaledVector(forwardVec, 8.5);
      groupRef.current.quaternion.copy(camera.quaternion);
      groupRef.current.rotation.z += sceneState.lightningZoneIndex * 1.15;
      groupRef.current.visible = intensity > 0.02;
    }

    matRefs.current.forEach((mat, i) => {
      if (!mat) return;
      const flicker = 0.65 + 0.35 * Math.sin(intensity * 26 + i * 2.1);
      mat.opacity = Math.min(0.85, intensity * 0.82 * flicker);
    });

    if (lightRef.current) {
      lightRef.current.intensity = intensity * 3.2;
      lightRef.current.position.copy(camera.position);
    }
  });

  return (
    <>
      <pointLight ref={lightRef} color="#76C7FF" distance={26} intensity={0} />
      <group ref={groupRef} visible={false}>
        {boltGeos.map((geo, idx) => (
          <lineSegments key={idx} geometry={geo}>
            <lineBasicMaterial
              ref={(el) => (matRefs.current[idx] = el)}
              color={idx === 1 ? '#F5F8FF' : '#76C7FF'}
              transparent
              opacity={0}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </lineSegments>
        ))}
      </group>
    </>
  );
}
