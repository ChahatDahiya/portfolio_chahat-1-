import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { sceneState } from '../utils/sceneState';

export default function ContactPortal({ position = [0, 0, -140] }) {
  const outerRingRef = useRef();
  const midRingRef = useRef();
  const innerRingRef = useRef();

  const portalShader = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        varying vec2 vUv;
        void main() {
          vec2 c = vUv - 0.5;
          float r = length(c) * 2.0;
          float core = smoothstep(1.0, 0.0, r);
          float pulse = 0.85 + 0.15 * sin(uTime * 1.9 - r * 7.0);
          vec3 col = mix(vec3(0.05, 0.25, 0.85), vec3(0.46, 0.78, 1.0), core) * pulse;
          float alpha = pow(core, 2.1) * 0.52;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const motion = sceneState.reducedMotion ? 0.15 : 1;
    portalShader.uniforms.uTime.value = state.clock.elapsedTime;

    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += dt * 0.18 * motion;
    }
    if (midRingRef.current) {
      midRingRef.current.rotation.z -= dt * 0.26 * motion;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z += dt * 0.34 * motion;
    }
  });

  return (
    <group position={position}>
      {/* Luminous radial threshold */}
      <mesh material={portalShader} scale={[9.2, 9.2, 1]}>
        <planeGeometry args={[1, 1]} />
      </mesh>

      {/* Outer concentric portal gate */}
      <group ref={outerRingRef}>
        <mesh>
          <torusGeometry args={[3.9, 0.05, 16, 120]} />
          <meshStandardMaterial
            color="#2979FF"
            emissive="#2979FF"
            emissiveIntensity={1.1}
            metalness={0.8}
            roughness={0.2}
          />
        </mesh>
        <mesh>
          <torusGeometry args={[4.35, 0.015, 12, 120, Math.PI * 1.4]} />
          <meshBasicMaterial color="#76C7FF" transparent opacity={0.55} />
        </mesh>
      </group>

      {/* Middle precision ring */}
      <group ref={midRingRef}>
        <mesh>
          <torusGeometry args={[3.15, 0.032, 16, 110]} />
          <meshStandardMaterial
            color="#76C7FF"
            emissive="#76C7FF"
            emissiveIntensity={0.85}
            transparent
            opacity={0.85}
          />
        </mesh>
      </group>

      {/* Inner energy iris */}
      <group ref={innerRingRef}>
        <mesh>
          <torusGeometry args={[2.35, 0.022, 16, 96, Math.PI * 1.65]} />
          <meshBasicMaterial color="#F5F8FF" transparent opacity={0.78} />
        </mesh>
      </group>
    </group>
  );
}
