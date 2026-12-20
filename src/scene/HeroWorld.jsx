import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { sceneState } from '../utils/sceneState';

function GlowHalo({ scale = 5.5, opacity = 0.28, color = '#2979FF' }) {
  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uColor: { value: new THREE.Color(color) },
        uOpacity: { value: opacity },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        varying vec2 vUv;
        void main() {
          float d = distance(vUv, vec2(0.5));
          float alpha = pow(max(0.0, 1.0 - d * 2.0), 2.4) * uOpacity;
          gl_FragColor = vec4(uColor, alpha);
        }
      `,
    });
  }, [color, opacity]);

  return (
    <mesh scale={[scale, scale, 1]} material={material}>
      <planeGeometry args={[1, 1]} />
    </mesh>
  );
}

export default function HeroWorld({ position = [0, 0, 0] }) {
  const groupRef = useRef();
  const outerShellRef = useRef();
  const innerCoreRef = useRef();
  const ring1Ref = useRef();
  const ring2Ref = useRef();
  const ring3Ref = useRef();
  const nodesRef = useRef();

  const icosaEdges = useMemo(() => {
    const geo = new THREE.IcosahedronGeometry(2.05, 1);
    const edges = new THREE.EdgesGeometry(geo);
    geo.dispose();
    return edges;
  }, []);

  const octaEdges = useMemo(() => {
    const geo = new THREE.OctahedronGeometry(1.18, 0);
    const edges = new THREE.EdgesGeometry(geo);
    geo.dispose();
    return edges;
  }, []);

  const orbitNodes = useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => {
      const phi = Math.acos(-1 + (2 * i + 1) / 12);
      const theta = Math.sqrt(12 * Math.PI) * phi;
      const r = 2.65 + (i % 3) * 0.25;
      return new THREE.Vector3(
        r * Math.cos(theta) * Math.sin(phi),
        r * Math.sin(theta) * Math.sin(phi),
        r * Math.cos(phi)
      );
    });
  }, []);

  const nodeLines = useMemo(() => {
    const pts = [];
    for (let i = 0; i < orbitNodes.length; i++) {
      pts.push(0, 0, 0, orbitNodes[i].x, orbitNodes[i].y, orbitNodes[i].z);
      const next = orbitNodes[(i + 1) % orbitNodes.length];
      pts.push(
        orbitNodes[i].x,
        orbitNodes[i].y,
        orbitNodes[i].z,
        next.x,
        next.y,
        next.z
      );
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    return geo;
  }, [orbitNodes]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const p = sceneState.smoothProgress;
    const motionFactor = sceneState.reducedMotion ? 0.15 : 1;

    if (groupRef.current) {
      // Shift structure gracefully to the right side on desktop so left typography breathes
      const desktopOffsetX = sceneState.isMobile ? 0 : 2.35;
      groupRef.current.position.x = THREE.MathUtils.lerp(
        groupRef.current.position.x,
        desktopOffsetX + sceneState.pointerX * 0.45 * motionFactor,
        0.06
      );
      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        (sceneState.isMobile ? 1.15 : 0.05) +
          Math.sin(t * 0.65) * 0.18 * motionFactor +
          sceneState.pointerY * 0.25 * motionFactor,
        0.06
      );

      // Expand & transform softly as scroll moves out of Hero into About
      const heroExpand = THREE.MathUtils.smoothstep(p, 0.02, 0.18);
      const s = (sceneState.isMobile ? 0.68 : 1.0) * (1 + heroExpand * 0.55);
      groupRef.current.scale.setScalar(s);
    }

    if (outerShellRef.current) {
      outerShellRef.current.rotation.y += dt * 0.14 * motionFactor;
      outerShellRef.current.rotation.x += dt * 0.07 * motionFactor;
    }
    if (innerCoreRef.current) {
      innerCoreRef.current.rotation.y -= dt * 0.32 * motionFactor;
      innerCoreRef.current.rotation.z += dt * 0.18 * motionFactor;
      const pulse = 1 + Math.sin(t * 2.1) * 0.05 * motionFactor;
      innerCoreRef.current.scale.setScalar(pulse);
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += dt * 0.18 * motionFactor;
      ring1Ref.current.rotation.x = 1.18 + Math.sin(t * 0.5) * 0.08 * motionFactor;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= dt * 0.13 * motionFactor;
      ring2Ref.current.rotation.y = 0.72 + Math.cos(t * 0.45) * 0.1 * motionFactor;
    }
    if (ring3Ref.current) {
      ring3Ref.current.rotation.x -= dt * 0.09 * motionFactor;
      ring3Ref.current.rotation.y += dt * 0.11 * motionFactor;
    }
    if (nodesRef.current) {
      nodesRef.current.rotation.y += dt * 0.09 * motionFactor;
    }
  });

  return (
    <group position={position}>
      {/* Reflective subtle horizon ring beneath the hero space */}
      <mesh position={[0, -3.4, -1]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.5, 9.5, 64]} />
        <meshStandardMaterial
          color="#08152B"
          metalness={0.85}
          roughness={0.25}
          transparent
          opacity={0.35}
        />
      </mesh>
      <mesh position={[0, -3.38, -1]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[4.4, 4.46, 96]} />
        <meshBasicMaterial color="#2979FF" transparent opacity={0.35} />
      </mesh>

      {/* Main Hero Geometric Energy Structure */}
      <group ref={groupRef}>
        <GlowHalo scale={7.5} opacity={0.26} color="#2979FF" />
        <GlowHalo scale={3.6} opacity={0.32} color="#76C7FF" />

        {/* Subtle volumetric light rays */}
        <mesh position={[0, 1.4, -0.5]} rotation={[0.15, 0, 0.28]}>
          <coneGeometry args={[2.8, 8.2, 24, 1, true]} />
          <meshBasicMaterial
            color="#2979FF"
            transparent
            opacity={0.055}
            depthWrite={false}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        {/* Outer translucent glass icosahedron + glowing edges */}
        <group ref={outerShellRef}>
          <mesh>
            <icosahedronGeometry args={[2.02, 1]} />
            <meshPhysicalMaterial
              color="#08152B"
              emissive="#102746"
              emissiveIntensity={0.45}
              metalness={0.25}
              roughness={0.14}
              transparent
              opacity={0.22}
              clearcoat={1}
              clearcoatRoughness={0.1}
            />
          </mesh>
          <lineSegments geometry={icosaEdges}>
            <lineBasicMaterial color="#76C7FF" transparent opacity={0.58} />
          </lineSegments>
        </group>

        {/* Inner glowing crystal core */}
        <group ref={innerCoreRef}>
          <mesh>
            <octahedronGeometry args={[0.92, 0]} />
            <meshStandardMaterial
              color="#F5F8FF"
              emissive="#2979FF"
              emissiveIntensity={1.65}
              metalness={0.6}
              roughness={0.12}
            />
          </mesh>
          <lineSegments geometry={octaEdges}>
            <lineBasicMaterial color="#F5F8FF" transparent opacity={0.78} />
          </lineSegments>
        </group>

        {/* Gyroscopic metallic & electric-blue rings */}
        <mesh ref={ring1Ref}>
          <torusGeometry args={[2.85, 0.025, 16, 120]} />
          <meshStandardMaterial
            color="#76C7FF"
            emissive="#2979FF"
            emissiveIntensity={0.95}
            metalness={0.85}
            roughness={0.2}
          />
        </mesh>
        <mesh ref={ring2Ref}>
          <torusGeometry args={[3.35, 0.016, 16, 128]} />
          <meshStandardMaterial
            color="#F5F8FF"
            emissive="#2979FF"
            emissiveIntensity={0.45}
            metalness={0.9}
            roughness={0.15}
            transparent
            opacity={0.75}
          />
        </mesh>
        <mesh ref={ring3Ref}>
          <torusGeometry args={[3.95, 0.01, 12, 128]} />
          <meshBasicMaterial color="#76C7FF" transparent opacity={0.28} />
        </mesh>

        {/* Interconnected idea nodes */}
        <group ref={nodesRef}>
          <lineSegments geometry={nodeLines}>
            <lineBasicMaterial color="#2979FF" transparent opacity={0.3} />
          </lineSegments>
          {orbitNodes.map((pos, idx) => (
            <mesh key={idx} position={pos}>
              <sphereGeometry args={[idx % 3 === 0 ? 0.08 : 0.055, 14, 14]} />
              <meshBasicMaterial color={idx % 2 === 0 ? '#76C7FF' : '#F5F8FF'} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
}
