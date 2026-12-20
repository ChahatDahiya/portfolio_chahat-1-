import React from 'react';

/**
 * Lightweight CSS/SVG atmospheric universe fallback for limited-WebGL devices
 * or when WebGL context creation fails.
 */
export default function CosmicFallback() {
  return (
    <div
      className="fixed inset-0 z-0 cosmic-fallback-bg overflow-hidden pointer-events-none"
      aria-hidden="true"
    >
      <div
        className="absolute top-[14%] left-[52%] w-[520px] h-[520px] -translate-x-1/2 rounded-full opacity-35"
        style={{
          background:
            'radial-gradient(circle, rgba(41,121,255,0.45) 0%, rgba(118,199,255,0.12) 40%, transparent 72%)',
          filter: 'blur(40px)',
        }}
      />
      <svg className="absolute inset-0 w-full h-full opacity-30" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="fallbackLine" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#76C7FF" stopOpacity="0" />
            <stop offset="50%" stopColor="#2979FF" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#76C7FF" stopOpacity="0" />
          </linearGradient>
        </defs>
        <circle cx="600" cy="360" r="190" fill="none" stroke="url(#fallbackLine)" strokeWidth="1" />
        <circle cx="600" cy="360" r="280" fill="none" stroke="url(#fallbackLine)" strokeWidth="0.6" strokeDasharray="6 10" />
        <line x1="120" y1="680" x2="1080" y2="120" stroke="url(#fallbackLine)" strokeWidth="0.6" />
      </svg>
    </div>
  );
}
