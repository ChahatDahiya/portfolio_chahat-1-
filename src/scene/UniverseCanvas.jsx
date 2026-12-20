import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import HeroWorld from './HeroWorld';
import AboutWorld from './AboutWorld';
import ProjectsWorld from './ProjectsWorld';
import ExperienceWorld from './ExperienceWorld';
import MunWorld from './MunWorld';
import AchievementsWorld from './AchievementsWorld';
import SkillsWorld from './SkillsWorld';
import ContactPortal from './ContactPortal';
import LightningTransitions from './LightningTransitions';
import { sceneState } from '../utils/sceneState';

/**
 * Deep space particle field spanning the entire 3D universe tunnel.
 */
function CosmicParticles({ count = 1350 }) {
  const ref = useRef();

  const { geo } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const palette = [
      new THREE.Color('#76C7FF'),
      new THREE.Color('#2979FF'),
      new THREE.Color('#F5F8FF'),
      new THREE.Color('#102746'),
    ];

    for (let i = 0; i < count; i++) {
      // Spread along tunnel from z = 12 down to z = -155
      const r1 = Math.sin(i * 12.9898) * 43758.5453;
      const r2 = Math.sin(i * 78.233) * 43758.5453;
      const r3 = Math.sin(i * 39.425) * 43758.5453;
      const u1 = r1 - Math.floor(r1);
      const u2 = r2 - Math.floor(r2);
      const u3 = r3 - Math.floor(r3);

      const angle = u1 * Math.PI * 2;
      const radius = 3.2 + Math.pow(u2, 0.7) * 20;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = Math.sin(angle) * radius * 0.72;
      positions[i * 3 + 2] = 10 - u3 * 168;

      const col = palette[i % palette.length];
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return { geo: g };
  }, [count]);

  useFrame((_, delta) => {
    if (ref.current && !sceneState.reducedMotion) {
      ref.current.rotation.z += Math.min(delta, 0.05) * 0.012;
    }
  });

  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial
        size={0.09}
        vertexColors
        transparent
        opacity={0.75}
        depthWrite={false}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/**
 * Scroll-driven Camera Rig gliding along a continuous CatmullRomCurve3 spline.
 * Upward scrolling reverses seamlessly with zero trapping.
 */
function CameraRig({ onFirstFrame }) {
  const { camera, scene } = useThree();
  const readyFired = useRef(false);

  const camCurve = useMemo(() => {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.25, 9.2), // Home
      new THREE.Vector3(-0.9, 0.3, -10.5), // About
      new THREE.Vector3(0.4, 0.45, -31.0), // Projects: Nudge AI
      new THREE.Vector3(-0.35, 0.2, -45.5), // Projects: MargSync
      new THREE.Vector3(0.6, 0.15, -62.5), // Experience
      new THREE.Vector3(-0.4, 0.35, -81.5), // MUN
      new THREE.Vector3(0.0, 0.25, -101.0), // Achievements
      new THREE.Vector3(0.0, 0.3, -114.5), // Skills
      new THREE.Vector3(0.0, 0.0, -130.5), // Contact Portal
    ]);
  }, []);

  const lookCurve = useMemo(() => {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.75, 0.0, -1.0),
      new THREE.Vector3(-0.2, 0.0, -21.0),
      new THREE.Vector3(1.1, 0.1, -40.5),
      new THREE.Vector3(-1.0, -0.45, -53.5),
      new THREE.Vector3(0.0, 0.0, -72.0),
      new THREE.Vector3(0.6, -0.1, -92.0),
      new THREE.Vector3(0.0, 0.1, -110.0),
      new THREE.Vector3(0.0, 0.0, -124.0),
      new THREE.Vector3(0.0, 0.0, -141.0),
    ]);
  }, []);

  const colorStops = useMemo(
    () => [
      new THREE.Color('#050B18'),
      new THREE.Color('#08152B'),
      new THREE.Color('#050B18'),
      new THREE.Color('#08152B'),
      new THREE.Color('#050B18'),
      new THREE.Color('#08152B'),
      new THREE.Color('#050B18'),
      new THREE.Color('#02040A'),
    ],
    []
  );

  const posVec = useMemo(() => new THREE.Vector3(), []);
  const lookVec = useMemo(() => new THREE.Vector3(), []);
  const tempColor = useMemo(() => new THREE.Color(), []);

  useFrame((_, delta) => {
    if (!readyFired.current) {
      readyFired.current = true;
      onFirstFrame?.();
    }

    const dt = Math.min(delta, 0.05);
    const lerpSpeed = sceneState.reducedMotion ? 0.18 : 1 - Math.exp(-dt * 5.2);
    sceneState.smoothProgress = THREE.MathUtils.lerp(
      sceneState.smoothProgress,
      sceneState.scrollProgress,
      lerpSpeed
    );

    const p = THREE.MathUtils.clamp(sceneState.smoothProgress, 0, 1);
    camCurve.getPointAt(p, posVec);
    lookCurve.getPointAt(p, lookVec);

    const parallaxScale = sceneState.reducedMotion ? 0 : sceneState.isMobile ? 0.25 : 0.72;
    camera.position.set(
      posVec.x + sceneState.pointerX * parallaxScale,
      posVec.y + sceneState.pointerY * parallaxScale * 0.55,
      posVec.z
    );
    camera.lookAt(
      lookVec.x + sceneState.pointerX * parallaxScale * 0.35,
      lookVec.y + sceneState.pointerY * parallaxScale * 0.2,
      lookVec.z
    );

    // Smooth atmospheric background / fog color shift across worlds
    const scaled = p * (colorStops.length - 1);
    const idx = Math.min(colorStops.length - 2, Math.floor(scaled));
    const frac = scaled - idx;
    tempColor.copy(colorStops[idx]).lerp(colorStops[idx + 1], frac);
    if (scene.background) scene.background.copy(tempColor);
    if (scene.fog) scene.fog.color.copy(tempColor);
  });

  useEffect(() => {
    camera.fov = sceneState.isMobile ? 58 : 48;
    camera.updateProjectionMatrix();
  }, [camera]);

  return null;
}

export default function UniverseCanvas({ onReady, isMobile = false }) {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true">
      <Canvas
        dpr={isMobile ? [1, 1.25] : [1, 1.75]}
        camera={{ position: [0, 0.25, 9.2], fov: isMobile ? 58 : 48, near: 0.1, far: 180 }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15,
        }}
        onCreated={({ scene }) => {
          scene.background = new THREE.Color('#050B18');
          scene.fog = new THREE.FogExp2('#050B18', 0.025);
        }}
      >
        <ambientLight intensity={0.44} color="#76C7FF" />
        <directionalLight position={[8, 10, 12]} intensity={1.18} color="#F5F8FF" />
        <pointLight position={[2.5, 1.5, 2]} intensity={2.4} distance={18} color="#2979FF" />
        <pointLight position={[-3, 1, -20]} intensity={1.9} distance={22} color="#76C7FF" />
        <pointLight position={[2, 1, -42]} intensity={2.2} distance={24} color="#2979FF" />
        <pointLight position={[-2, 1, -55]} intensity={2.0} distance={24} color="#76C7FF" />
        <pointLight position={[0, 2, -72]} intensity={1.9} distance={24} color="#2979FF" />
        <pointLight position={[2, 1.5, -92]} intensity={2.1} distance={26} color="#76C7FF" />
        <pointLight position={[0, 2, -110]} intensity={1.9} distance={22} color="#2979FF" />
        <pointLight position={[0, 1, -124]} intensity={2.1} distance={22} color="#76C7FF" />
        <pointLight position={[0, 0, -138]} intensity={3.2} distance={28} color="#2979FF" />

        <CosmicParticles count={isMobile ? 650 : 1400} />

        <HeroWorld position={[0, 0, 0]} />
        <AboutWorld position={[0, 0, -20]} />
        <ProjectsWorld isMobile={isMobile} />
        <ExperienceWorld position={[0, 0, -72]} />
        <MunWorld position={[0, 0, -92]} isMobile={isMobile} />
        <AchievementsWorld position={[0, 0, -110]} />
        <SkillsWorld position={[0, 0, -124]} />
        <ContactPortal position={[0, 0, -140]} />

        <LightningTransitions />
        <CameraRig onFirstFrame={onReady} />
      </Canvas>

      {/* Luminous soft atmospheric frame */}
      <div className="cinema-vignette fixed inset-0 pointer-events-none" />
    </div>
  );
}
