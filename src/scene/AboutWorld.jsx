import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { sceneState } from '../utils/sceneState';

export default function AboutWorld({ position = [0, 0, -20] }) {
  const neuralRef = useRef();
  const globeRef = useRef();
  const waveRef = useRef();

  // Deterministic pseudo-random neural nodes
  const { nodes, lineGeo } = useMemo(() => {
    const pts = [];
    const count = 26;
    for (let i = 0; i < count; i++) {
      const a = i * 2.39996;
      const r = 1.6 + ((i * 37) % 100) / 38;
      const x = Math.cos(a) * r * 1.45;
      const y = (((i * 53) % 100) / 100 - 0.5) * 4.2;
      const z = Math.sin(a) * r * 0.9;
      pts.push(new THREE.Vector3(x, y, z));
    }

    const linePositions = [];
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const d = pts[i].distanceTo(pts[j]);
        if (d < 2.65) {
          linePositions.push(pts[i].x, pts[i].y, pts[i].z, pts[j].x, pts[j].y, pts[j].z);
        }
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
    return { nodes: pts, lineGeo: geo };
  }, []);

  // Sound wave ribbon lines
  const { waveGeos, waveLines } = useMemo(() => {
    const geos = [];
    const lines = [];
    [0, 1, 2].forEach((band) => {
      const segments = 64;
      const arr = new Float32Array((segments + 1) * 3);
      for (let i = 0; i <= segments; i++) {
        const u = i / segments;
        const x = (u - 0.5) * 11;
        const y = Math.sin(u * Math.PI * 3.5 + band * 1.2) * (0.45 + band * 0.14);
        const z = (band - 1) * 0.45;
        arr[i * 3] = x;
        arr[i * 3 + 1] = y;
        arr[i * 3 + 2] = z;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
      const mat = new THREE.LineBasicMaterial({
        color: band === 1 ? '#76C7FF' : '#2979FF',
        transparent: true,
        opacity: 0.42 - band * 0.06,
      });
      geos.push(g);
      lines.push(new THREE.Line(g, mat));
    });
    return { waveGeos: geos, waveLines: lines };
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const motion = sceneState.reducedMotion ? 0.15 : 1;

    if (neuralRef.current) {
      neuralRef.current.rotation.y += dt * 0.08 * motion;
      neuralRef.current.position.y = Math.sin(t * 0.5) * 0.15 * motion;
    }
    if (globeRef.current) {
      globeRef.current.rotation.y += dt * 0.18 * motion;
      globeRef.current.rotation.z = 0.2;
    }
    if (waveRef.current && !sceneState.reducedMotion) {
      waveGeos.forEach((geo, band) => {
        const attr = geo.attributes.position;
        for (let i = 0; i < attr.count; i++) {
          const u = i / (attr.count - 1);
          const env = Math.sin(u * Math.PI);
          const y =
            Math.sin(u * Math.PI * 3.8 + t * (1.2 + band * 0.25) + band * 1.3) *
            (0.38 + band * 0.12) *
            env;
          attr.setY(i, y);
        }
        attr.needsUpdate = true;
      });
    }
  });

  return (
    <group position={position}>
      {/* Floating neural network cluster on left/mid depth */}
      <group ref={neuralRef} position={[-3.2, 0.3, -1.5]}>
        <lineSegments geometry={lineGeo}>
          <lineBasicMaterial color="#2979FF" transparent opacity={0.38} />
        </lineSegments>
        {nodes.map((n, i) => (
          <mesh key={i} position={n}>
            <sphereGeometry args={[i % 4 === 0 ? 0.11 : 0.06, 12, 12]} />
            <meshBasicMaterial color={i % 3 === 0 ? '#76C7FF' : '#F5F8FF'} />
          </mesh>
        ))}
      </group>

      {/* Subtle orbiting wireframe globe symbolizing global perspectives */}
      <group ref={globeRef} position={[3.8, 1.4, -2.2]}>
        <mesh>
          <sphereGeometry args={[1.25, 18, 14]} />
          <meshBasicMaterial color="#76C7FF" wireframe transparent opacity={0.25} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.92, 24, 24]} />
          <meshStandardMaterial
            color="#08152B"
            emissive="#102746"
            emissiveIntensity={0.6}
            transparent
            opacity={0.4}
          />
        </mesh>
      </group>

      {/* Code-inspired translucent geometric slabs */}
      <group position={[4.1, -1.6, -0.5]} rotation={[0.15, -0.45, 0.08]}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[i * 0.25, i * 0.32, -i * 0.4]}>
            <boxGeometry args={[1.9, 0.08, 0.9]} />
            <meshPhysicalMaterial
              color="#102746"
              emissive="#2979FF"
              emissiveIntensity={0.25}
              transparent
              opacity={0.42 - i * 0.08}
              roughness={0.2}
              metalness={0.6}
            />
          </mesh>
        ))}
      </group>

      {/* Sinusoidal sound-wave structures spanning behind */}
      <group ref={waveRef} position={[0, -2.4, -3.5]}>
        {waveLines.map((lineObj, i) => (
          <primitive key={i} object={lineObj} />
        ))}
      </group>
    </group>
  );
}
