/**
 * Mutable shared state read inside Three.js useFrame without triggering React re-renders.
 * Synchronised smoothly by GSAP ScrollTrigger + pointer tracking.
 */
export const sceneState = {
  scrollProgress: 0, // raw target 0..1
  smoothProgress: 0, // lerped 0..1 inside Three.js
  scrollVelocity: 0,
  pointerX: 0, // -1..1
  pointerY: 0, // -1..1
  activeSection: 'home',
  activeProject: 'nudge-ai', // 'nudge-ai' | 'margsync'
  activeSkillCluster: null, // cluster id or null
  lightningPulse: 0, // 0..1 brief electric blue arc flash
  lightningZoneIndex: 0,
  reducedMotion: false,
  isMobile: false,
};

export const LIGHTNING_THRESHOLDS = [0.09, 0.20, 0.43, 0.55, 0.68, 0.81, 0.93];

export function checkWebGLSupport() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}
