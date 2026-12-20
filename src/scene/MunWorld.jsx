import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { sceneState } from '../utils/sceneState';

function latLonToVec3(lat, lon, r) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta)
  );
}

export default function MunWorld({ position = [0, 0, -92], isMobile = false }) {
  const globeRef = useRef();
  const waveRingRefs = useRef([]);

  const markers = useMemo(
    () => [
      { lat: 28.6, lon: 77.2 }, // New Delhi / India
      { lat: 46.2, lon: 6.1 }, // Geneva (UNHRC)
      { lat: 40.7, lon: -74.0 }, // New York (UNHQ)
      { lat: 51.5, lon: -0.12 }, // London
      { lat: 35.7, lon: 139.7 }, // Tokyo
      { lat: -33.8, lon: 151.2 }, // Sydney
      { lat: -1.3, lon: 36.8 }, // Nairobi
    ],
    []
  );

  const dotGeo = useMemo(() => {
    const pts = [];
    const total = 420;
    for (let i = 0; i < total; i++) {
      const phi = Math.acos(-1 + (2 * i + 1) / total);
      const theta = Math.sqrt(total * Math.PI) * phi;
      const r = 2.18;
      pts.push(
        r * Math.cos(theta) * Math.sin(phi),
        r * Math.sin(theta) * Math.sin(phi),
        r * Math.cos(phi)
      );
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, []);

  const arcTubes = useMemo(() => {
    const pairs = [
      [0, 1],
      [0, 2],
      [1, 2],
      [0, 4],
      [0, 6],
      [3, 1],
      [4, 5],
    ];
    return pairs.map(([a, b]) => {
      const p1 = latLonToVec3(markers[a].lat, markers[a].lon, 2.2);
      const p2 = latLonToVec3(markers[b].lat, markers[b].lon, 2.2);
      const mid = p1
        .clone()
        .add(p2)
        .multiplyScalar(0.5)
        .normalize()
        .multiplyScalar(3.15);
      const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
      return new THREE.TubeGeometry(curve, 32, 0.015, 6, false);
    });
  }, [markers]);

  const markerPositions = useMemo(
    () => markers.map((m) => latLonToVec3(m.lat, m.lon, 2.22)),
    [markers]
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const motion = sceneState.reducedMotion ? 0.15 : 1;

    if (globeRef.current) {
      globeRef.current.rotation.y += dt * 0.11 * motion;
    }

    // Gentle expanding sound waves from podium microphone (purely visual)
    waveRingRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const phase = ((t * 0.55 + i * 0.33) % 1);
      const s = 0.4 + phase * 2.1;
      mesh.scale.setScalar(s);
      mesh.material.opacity = (1 - phase) * 0.48;
    });
  });

  return (
    <group position={position}>
      {/* Diplomatic Floating Globe */}
      <group ref={globeRef} position={[isMobile ? 0 : 2.1, 0.35, -1.2]}>
        <mesh>
          <sphereGeometry args={[2.12, 32, 32]} />
          <meshPhysicalMaterial
            color="#08152B"
            emissive="#102746"
            emissiveIntensity={0.45}
            transparent
            opacity={0.78}
            roughness={0.3}
            metalness={0.5}
          />
        </mesh>
        <mesh>
          <sphereGeometry args={[2.17, 24, 18]} />
          <meshBasicMaterial color="#2979FF" wireframe transparent opacity={0.22} />
        </mesh>
        <points geometry={dotGeo}>
          <pointsMaterial color="#76C7FF" size={0.045} transparent opacity={0.75} sizeAttenuation />
        </points>

        {/* Country beacon markers */}
        {markerPositions.map((pos, idx) => (
          <mesh key={idx} position={pos}>
            <sphereGeometry args={[idx === 0 || idx === 1 ? 0.075 : 0.052, 12, 12]} />
            <meshBasicMaterial color={idx === 0 ? '#F5F8FF' : '#76C7FF'} />
          </mesh>
        ))}

        {/* International diplomatic connection arcs */}
        {arcTubes.map((geo, idx) => (
          <mesh key={`arc-${idx}`} geometry={geo}>
            <meshBasicMaterial color="#76C7FF" transparent opacity={0.58} />
          </mesh>
        ))}
      </group>

      {/* Circular UN-inspired conference chamber ring */}
      <group
        position={[isMobile ? 0 : 2.1, -1.85, -1.2]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <mesh>
          <ringGeometry args={[3.15, 3.65, 64]} />
          <meshStandardMaterial
            color="#102746"
            emissive="#2979FF"
            emissiveIntensity={0.18}
            metalness={0.8}
            roughness={0.28}
            transparent
            opacity={0.7}
          />
        </mesh>
        <mesh position={[0, 0, 0.02]}>
          <ringGeometry args={[3.65, 3.7, 64]} />
          <meshBasicMaterial color="#76C7FF" transparent opacity={0.55} />
        </mesh>
        <mesh position={[0, 0, 0.01]}>
          <ringGeometry args={[2.55, 2.58, 64]} />
          <meshBasicMaterial color="#2979FF" transparent opacity={0.42} />
        </mesh>
      </group>

      {/* Illuminated 3D Speaking Podium / Microphone with visual sound waves */}
      <group position={[isMobile ? 0 : -2.6, -1.25, 1.4]}>
        {/* Pedestal */}
        <mesh position={[0, -0.5, 0]}>
          <cylinderGeometry args={[0.38, 0.56, 0.2, 24]} />
          <meshStandardMaterial color="#102746" metalness={0.85} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.25, 0]}>
          <cylinderGeometry args={[0.04, 0.055, 1.4, 16]} />
          <meshStandardMaterial color="#76C7FF" metalness={0.9} roughness={0.2} />
        </mesh>
        {/* Glowing microphone capsule */}
        <mesh position={[0, 1.05, 0]}>
          <capsuleGeometry args={[0.14, 0.22, 10, 18]} />
          <meshStandardMaterial
            color="#E8F4FF"
            emissive="#2979FF"
            emissiveIntensity={1.25}
            metalness={0.75}
            roughness={0.18}
          />
        </mesh>

        {/* Radial blue sound waves */}
        {[0, 1, 2].map((i) => (
          <mesh
            key={i}
            position={[0, 1.08, 0]}
            ref={(el) => (waveRingRefs.current[i] = el)}
          >
            <torusGeometry args={[0.42, 0.012, 10, 48]} />
            <meshBasicMaterial color="#76C7FF" transparent opacity={0.4} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
