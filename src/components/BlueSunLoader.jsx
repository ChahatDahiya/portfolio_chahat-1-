import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const INWARD_PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  angle: `${(i * 360) / 18}deg`,
  radius: `${92 + (i % 4) * 20}px`,
  duration: `${1.9 + (i % 5) * 0.28}s`,
  delay: `${-(i * 0.19)}s`,
  size: i % 3 === 0 ? 3.5 : 2.2,
}));

export default function BlueSunLoader({ visible, progress = 0 }) {
  const clampedProgress = useMemo(
    () => Math.min(100, Math.max(0, Math.round(progress))),
    [progress]
  );

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="blue-sun-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.08 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#050B18] select-none overflow-hidden"
          role="status"
          aria-live="polite"
          aria-label="Initialising experience"
        >
          {/* Ambient radial glow backdrop */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 50% 48%, rgba(41, 121, 255, 0.22) 0%, rgba(16, 39, 70, 0.14) 28%, rgba(5, 11, 24, 0.96) 64%)',
            }}
          />

          {/* Subtle star grain */}
          <div
            className="absolute inset-0 opacity-25 pointer-events-none"
            style={{
              backgroundImage:
                'radial-gradient(1px 1px at 20% 30%, #76C7FF, transparent), radial-gradient(1px 1px at 80% 25%, #F5F8FF, transparent), radial-gradient(1px 1px at 65% 75%, #2979FF, transparent), radial-gradient(1.5px 1.5px at 32% 72%, #76C7FF, transparent)',
            }}
          />

          {/* Miniature Blue Nuclear Sun */}
          <div className="relative w-64 h-64 flex items-center justify-center">
            {/* Radiating energy waves */}
            <div className="sun-wave-1 absolute w-24 h-24 rounded-full border border-[#76C7FF]/45 shadow-[0_0_24px_rgba(41,121,255,0.4)]" />
            <div className="sun-wave-2 absolute w-24 h-24 rounded-full border border-[#2979FF]/40 shadow-[0_0_18px_rgba(118,199,255,0.28)]" />
            <div className="sun-wave-3 absolute w-24 h-24 rounded-full border border-[#76C7FF]/25" />

            {/* Orbiting rings */}
            <div className="orbit-cw absolute w-44 h-44 rounded-full border border-[#2979FF]/30">
              <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-[#76C7FF] shadow-[0_0_14px_#76C7FF,0_0_28px_#2979FF]" />
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#2979FF] shadow-[0_0_10px_#2979FF]" />
            </div>

            <div
              className="orbit-ccw absolute w-56 h-56 rounded-full border border-[#76C7FF]/18"
              style={{ transform: 'rotateX(64deg)' }}
            >
              <span className="absolute top-1/2 -right-1 -translate-y-1/2 w-2 h-2 rounded-full bg-[#F5F8FF] shadow-[0_0_12px_#76C7FF]" />
              <span className="absolute top-1/2 -left-1 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[#76C7FF] shadow-[0_0_10px_#2979FF]" />
            </div>

            {/* Tilted orbital ellipse SVG */}
            <svg
              viewBox="0 0 240 240"
              className="absolute inset-0 w-full h-full opacity-55"
              aria-hidden="true"
            >
              <ellipse
                cx="120"
                cy="120"
                rx="96"
                ry="34"
                fill="none"
                stroke="url(#sunRingGrad1)"
                strokeWidth="0.9"
                transform="rotate(-24 120 120)"
              />
              <ellipse
                cx="120"
                cy="120"
                rx="88"
                ry="28"
                fill="none"
                stroke="url(#sunRingGrad2)"
                strokeWidth="0.75"
                transform="rotate(34 120 120)"
              />
              <defs>
                <linearGradient id="sunRingGrad1" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#2979FF" stopOpacity="0.1" />
                  <stop offset="50%" stopColor="#76C7FF" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#2979FF" stopOpacity="0.1" />
                </linearGradient>
                <linearGradient id="sunRingGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#76C7FF" stopOpacity="0.05" />
                  <stop offset="50%" stopColor="#2979FF" stopOpacity="0.7" />
                  <stop offset="100%" stopColor="#F5F8FF" stopOpacity="0.2" />
                </linearGradient>
              </defs>
            </svg>

            {/* Particles drawn inward into the core */}
            {INWARD_PARTICLES.map((p) => (
              <span
                key={p.id}
                className="particle-fission absolute rounded-full bg-[#76C7FF]"
                style={{
                  width: p.size,
                  height: p.size,
                  '--angle': p.angle,
                  '--radius': p.radius,
                  '--duration': p.duration,
                  '--delay': p.delay,
                  boxShadow: '0 0 8px rgba(118, 199, 255, 0.9), 0 0 14px rgba(41, 121, 255, 0.7)',
                }}
              />
            ))}

            {/* Soft outer plasma corona */}
            <div
              className="sun-core-animate absolute w-28 h-28 rounded-full"
              style={{
                background:
                  'radial-gradient(circle, rgba(118, 199, 255, 0.55) 0%, rgba(41, 121, 255, 0.28) 45%, transparent 74%)',
                filter: 'blur(8px)',
              }}
            />

            {/* Primary glowing nuclear core */}
            <div
              className="sun-core-animate relative w-16 h-16 rounded-full"
              style={{
                background:
                  'radial-gradient(circle at 38% 36%, #F5F8FF 0%, #9BD5FF 24%, #2979FF 62%, #08152B 100%)',
                boxShadow:
                  '0 0 28px rgba(118, 199, 255, 0.85), 0 0 60px rgba(41, 121, 255, 0.65), 0 0 100px rgba(41, 121, 255, 0.35), inset 0 0 16px rgba(245, 248, 255, 0.7)',
              }}
            />
          </div>

            {/* Label & progress */}
          <div className="mt-6 flex flex-col items-center gap-3 z-10">
            <p className="font-mono text-[11px] sm:text-xs tracking-[0.34em] text-[#76C7FF] uppercase">
              Initialising Experience...
            </p>
            <div className="w-44 h-[2px] rounded-full bg-[#102746] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#2979FF] via-[#76C7FF] to-[#F5F8FF] transition-all duration-300 ease-out"
                style={{ width: `${clampedProgress}%` }}
              />
            </div>
            <span className="font-mono text-[10px] tracking-[0.2em] text-[#F5F8FF]/55">
              {clampedProgress}%
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
