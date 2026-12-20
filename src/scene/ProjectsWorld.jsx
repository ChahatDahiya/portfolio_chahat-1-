import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { sceneState } from '../utils/sceneState';
import { SOCIAL_LINKS } from '../data/portfolio';

/**
 * 01. NUDGE AI — Opportunity Graph 3D centerpiece
 */
function OpportunityGraph({ position = [-2.2, 0.2, -39.5] }) {
  const groupRef = useRef();
  const pulseRefs = useRef([]);

  const sourceNodes = useMemo(
    () => [
      { label: 'LinkedIn', href: SOCIAL_LINKS.linkedin, pos: new THREE.Vector3(-2.8, 1.35, 0.4), color: '#76C7FF' },
      { label: 'Gmail', href: SOCIAL_LINKS.mailto, pos: new THREE.Vector3(-2.5, -1.2, 0.6), color: '#2979FF' },
      { label: 'GitHub', href: SOCIAL_LINKS.github, pos: new THREE.Vector3(0.2, 2.25, -0.4), color: '#76C7FF' },
    ],
    []
  );

  const opportunityNodes = useMemo(
    () => [
      new THREE.Vector3(2.4, 1.45, 0.35),
      new THREE.Vector3(2.9, -0.25, -0.5),
      new THREE.Vector3(2.05, -1.65, 0.65),
      new THREE.Vector3(-0.3, -2.05, -0.7),
    ],
    []
  );

  const curves = useMemo(() => {
    const all = [...sourceNodes.map((s) => s.pos), ...opportunityNodes];
    return all.map((end, idx) => {
      const mid = end
        .clone()
        .multiplyScalar(0.5)
        .add(new THREE.Vector3(0, idx % 2 === 0 ? 0.5 : -0.4, 0.45));
      return new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), mid, end);
    });
  }, [sourceNodes, opportunityNodes]);

  const tubeGeos = useMemo(() => {
    return curves.map((c) => new THREE.TubeGeometry(c, 28, 0.018, 6, false));
  }, [curves]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const isFocused = sceneState.activeProject === 'nudge-ai';
    const motion = sceneState.reducedMotion ? 0.15 : 1;

    if (groupRef.current) {
      groupRef.current.rotation.y += dt * (isFocused ? 0.18 : 0.09) * motion;
      const targetScale = isFocused ? 1.05 : 0.88;
      const s = THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, 0.06);
      groupRef.current.scale.setScalar(s);
    }

    pulseRefs.current.forEach((mesh, i) => {
      if (!mesh || !curves[i]) return;
      const u = ((t * 0.42 + i * 0.19) % 1);
      const pt = curves[i].getPoint(i < 3 ? 1 - u : u);
      mesh.position.copy(pt);
    });
  });

  return (
    <group ref={groupRef} position={position}>
      {/* Central Opportunity Graph core */}
      <mesh>
        <icosahedronGeometry args={[0.72, 1]} />
        <meshStandardMaterial
          color="#E4F2FF"
          emissive="#2979FF"
          emissiveIntensity={1.5}
          metalness={0.5}
          roughness={0.18}
        />
      </mesh>
      <mesh>
        <icosahedronGeometry args={[1.08, 0]} />
        <meshBasicMaterial color="#76C7FF" wireframe transparent opacity={0.42} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.72, 0.014, 10, 72]} />
        <meshBasicMaterial color="#2979FF" transparent opacity={0.4} />
      </mesh>

      {/* Curved luminous edges */}
      {tubeGeos.map((geo, i) => (
        <mesh key={i} geometry={geo}>
          <meshBasicMaterial
            color={i < 3 ? '#76C7FF' : '#2979FF'}
            transparent
            opacity={0.48}
          />
        </mesh>
      ))}

      {/* Traveling data pulse beads */}
      {curves.map((_, i) => (
        <mesh key={`p-${i}`} ref={(el) => (pulseRefs.current[i] = el)}>
          <sphereGeometry args={[0.065, 10, 10]} />
          <meshBasicMaterial color="#F5F8FF" />
        </mesh>
      ))}

      {/* Digital source nodes (LinkedIn, Gmail, GitHub) */}
      {sourceNodes.map((node) => (
        <group key={node.label} position={node.pos}>
          <mesh>
            <octahedronGeometry args={[0.26, 0]} />
            <meshStandardMaterial
              color={node.color}
              emissive="#2979FF"
              emissiveIntensity={1.1}
              metalness={0.4}
              roughness={0.2}
            />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.42, 16, 16]} />
            <meshBasicMaterial color="#76C7FF" wireframe transparent opacity={0.28} />
          </mesh>
          <Html
            position={[0, 0.6, 0]}
            center
            zIndexRange={[12, 5]}
          >
            <a
              href={node.href}
              target={node.label === 'Gmail' ? undefined : '_blank'}
              rel={node.label === 'Gmail' ? undefined : 'noopener noreferrer'}
              className="pointer-events-auto inline-flex items-center gap-1 font-mono text-[10px] tracking-[0.14em] uppercase text-[#F5F8FF] bg-[#050B18]/85 hover:bg-[#102746] border border-[#76C7FF]/45 hover:border-[#76C7FF] px-2.5 py-1 rounded-full backdrop-blur-md whitespace-nowrap transition-transform hover:scale-105"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#76C7FF]" />
              {node.label}
            </a>
          </Html>
        </group>
      ))}

      {/* Opportunity / Context destination nodes */}
      {opportunityNodes.map((pos, idx) => (
        <mesh key={`opp-${idx}`} position={pos}>
          <sphereGeometry args={[0.17, 16, 16]} />
          <meshStandardMaterial
            color="#C8E4FF"
            emissive="#2979FF"
            emissiveIntensity={0.85}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * 02. MARGSYNC — Miniature interactive 3D City & Transit Grid
 */
function MargSyncCity({ position = [2.1, -1.0, -52.5] }) {
  const cityRef = useRef();
  const busRefs = useRef([]);

  const buildings = useMemo(() => {
    const items = [];
    for (let gx = -3; gx <= 3; gx++) {
      for (let gz = -3; gz <= 3; gz++) {
        // Leave central avenues clear for roads
        if (gx === 0 || gz === 0) continue;
        const seed = Math.abs(Math.sin(gx * 12.9898 + gz * 78.233));
        const h = 0.45 + seed * 2.15;
        items.push({
          x: gx * 0.92,
          z: gz * 0.92,
          h,
          w: 0.56,
          d: 0.56,
          accent: seed > 0.62,
        });
      }
    }
    return items;
  }, []);

  const routes = useMemo(() => {
    return [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-3.4, 0.08, 0),
        new THREE.Vector3(-1.2, 0.08, 0),
        new THREE.Vector3(0, 0.08, 0),
        new THREE.Vector3(1.8, 0.08, 0),
        new THREE.Vector3(3.4, 0.08, 0),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.09, -3.4),
        new THREE.Vector3(0, 0.09, -1.4),
        new THREE.Vector3(0, 0.09, 0.1),
        new THREE.Vector3(0, 0.09, 1.8),
        new THREE.Vector3(0, 0.09, 3.4),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2.76, 0.1, -2.76),
        new THREE.Vector3(-1.84, 0.1, -1.84),
        new THREE.Vector3(0, 0.1, 0),
        new THREE.Vector3(1.84, 0.1, 1.84),
        new THREE.Vector3(2.76, 0.1, 2.76),
      ]),
    ];
  }, []);

  const routeTubes = useMemo(() => {
    return routes.map((r) => new THREE.TubeGeometry(r, 40, 0.032, 6, false));
  }, [routes]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const isFocused = sceneState.activeProject === 'margsync';
    const motion = sceneState.reducedMotion ? 0.15 : 1;

    if (cityRef.current) {
      cityRef.current.rotation.y += dt * (isFocused ? 0.16 : 0.08) * motion;
      const targetScale = isFocused ? 1.06 : 0.88;
      const s = THREE.MathUtils.lerp(cityRef.current.scale.x, targetScale, 0.06);
      cityRef.current.scale.setScalar(s);
    }

    busRefs.current.forEach((mesh, i) => {
      if (!mesh || !routes[i % routes.length]) return;
      const speed = 0.22 + (i % 3) * 0.07;
      const u = (t * speed + i * 0.31) % 1;
      const pt = routes[i % routes.length].getPoint(u);
      mesh.position.copy(pt);
    });
  });

  return (
    <group ref={cityRef} position={position} rotation={[0.24, -0.55, 0]}>
      {/* Base city platform */}
      <mesh position={[0, -0.06, 0]}>
        <boxGeometry args={[7.4, 0.12, 7.4]} />
        <meshStandardMaterial
          color="#061224"
          metalness={0.85}
          roughness={0.28}
        />
      </mesh>
      <gridHelper args={[7.2, 12, '#2979FF', '#102746']} position={[0, 0.01, 0]} />

      {/* Glass / slate miniature towers */}
      {buildings.map((b, i) => (
        <group key={i} position={[b.x, b.h / 2, b.z]}>
          <mesh>
            <boxGeometry args={[b.w, b.h, b.d]} />
            <meshPhysicalMaterial
              color={b.accent ? '#102746' : '#08152B'}
              emissive={b.accent ? '#2979FF' : '#08152B'}
              emissiveIntensity={b.accent ? 0.28 : 0.12}
              metalness={0.6}
              roughness={0.22}
              transparent
              opacity={0.88}
            />
          </mesh>
          {b.accent && (
            <mesh position={[0, b.h / 2 + 0.01, 0]}>
              <boxGeometry args={[b.w * 0.92, 0.02, b.d * 0.92]} />
              <meshBasicMaterial color="#76C7FF" transparent opacity={0.78} />
            </mesh>
          )}
        </group>
      ))}

      {/* Glowing route arteries */}
      {routeTubes.map((geo, i) => (
        <mesh key={`r-${i}`} geometry={geo}>
          <meshBasicMaterial color={i === 2 ? '#76C7FF' : '#2979FF'} transparent opacity={0.78} />
        </mesh>
      ))}

      {/* Moving transit / bus light capsules */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <mesh key={`bus-${i}`} ref={(el) => (busRefs.current[i] = el)}>
          <sphereGeometry args={[0.1, 10, 10]} />
          <meshBasicMaterial color="#F5F8FF" />
        </mesh>
      ))}

      {/* Subtle disruption / intersection alert beacon ring */}
      <mesh position={[0, 0.14, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.45, 0.54, 32]} />
        <meshBasicMaterial color="#76C7FF" transparent opacity={0.72} />
      </mesh>
    </group>
  );
}

export default function ProjectsWorld({ isMobile = false }) {
  return (
    <group>
      <OpportunityGraph position={[isMobile ? 0 : 2.35, 0.15, -40.5]} />
      <MargSyncCity position={[isMobile ? 0 : -2.25, -0.75, -53.5]} />
    </group>
  );
}
