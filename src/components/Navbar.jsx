import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ArrowUp } from 'lucide-react';
import { SECTIONS, PROFILE } from '../data/portfolio';

export default function Navbar({ activeSection, progress, onNavigate }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (id) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <>
      {/* Top Exploration Progress Line */}
      <div
        className="fixed top-0 left-0 right-0 z-50 h-[2px] bg-[#08152B]/60 pointer-events-none"
        aria-hidden="true"
      >
        <div
          className="h-full bg-gradient-to-r from-[#2979FF] via-[#76C7FF] to-[#F5F8FF] transition-[width] duration-100 ease-out"
          style={{ width: `${Math.min(100, Math.max(0, progress * 100))}%` }}
        />
      </div>

      {/* Main Floating Glass Navigation */}
      <header className="fixed top-4 left-0 right-0 z-40 px-4 sm:px-6 flex justify-center pointer-events-none">
        <nav
          aria-label="Primary navigation"
          className="glass-nav pointer-events-auto w-full max-w-5xl rounded-full px-4 sm:px-5 py-2.5 flex items-center justify-between"
        >
          {/* Brand mark */}
          <button
            type="button"
            onClick={() => handleLinkClick('home')}
            className="flex items-center gap-2.5 group focus:outline-none"
          >
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full rounded-full bg-[#2979FF] opacity-75 animate-ping" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#76C7FF] shadow-[0_0_10px_#76C7FF]" />
            </span>
            <span className="font-display font-semibold tracking-[0.18em] text-xs sm:text-sm text-[#F5F8FF] group-hover:text-[#76C7FF] transition-colors">
              {PROFILE.name}
            </span>
          </button>

          {/* Desktop links */}
          <ul className="hidden lg:flex items-center gap-1">
            {SECTIONS.map((sec) => {
              const isActive = activeSection === sec.id;
              return (
                <li key={sec.id}>
                  <button
                    type="button"
                    onClick={() => handleLinkClick(sec.id)}
                    className={`relative px-3 py-1.5 rounded-full text-xs font-medium tracking-wide transition-colors duration-200 ${
                      isActive
                        ? 'text-[#F5F8FF]'
                        : 'text-[#F5F8FF]/62 hover:text-[#76C7FF]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-pill"
                        transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-[#2979FF]/22 border border-[#76C7FF]/45 shadow-[0_0_18px_rgba(41,121,255,0.35)]"
                      />
                    )}
                    <span className="relative z-10">{sec.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Right progress readout + Mobile toggle */}
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-block font-mono text-[10px] tracking-[0.18em] text-[#76C7FF]/85">
              {String(Math.round(progress * 100)).padStart(2, '0')}%
            </span>
            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              className="lg:hidden p-1.5 rounded-full text-[#F5F8FF] hover:bg-[#2979FF]/20 transition-colors"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile Glass Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-20 left-4 right-4 z-40 lg:hidden glass-panel rounded-2xl p-4"
          >
            <ul className="grid grid-cols-2 gap-2">
              {SECTIONS.map((sec) => {
                const isActive = activeSection === sec.id;
                return (
                  <li key={sec.id}>
                    <button
                      type="button"
                      onClick={() => handleLinkClick(sec.id)}
                      className={`w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-left text-sm transition-all ${
                        isActive
                          ? 'bg-[#2979FF]/24 border border-[#76C7FF]/45 text-[#F5F8FF]'
                          : 'border border-transparent text-[#F5F8FF]/72 hover:bg-[#102746]/50 hover:text-[#F5F8FF]'
                      }`}
                    >
                      <span className="font-mono text-[10px] text-[#76C7FF]">{sec.index}</span>
                      <span>{sec.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Side Exploration Depth Dots (Desktop) */}
      <aside
        aria-label="Exploration progress"
        className="fixed right-5 top-1/2 -translate-y-1/2 z-30 hidden xl:flex flex-col items-center gap-3 pointer-events-auto"
      >
        {SECTIONS.map((sec) => {
          const isActive = activeSection === sec.id;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => onNavigate(sec.id)}
              title={sec.label}
              aria-label={`Jump to ${sec.label}`}
              className="group relative flex items-center justify-center p-1"
            >
              <span
                className={`block rounded-full transition-all duration-300 ${
                  isActive
                    ? 'w-2.5 h-2.5 bg-[#76C7FF] shadow-[0_0_12px_#2979FF]'
                    : 'w-1.5 h-1.5 bg-[#F5F8FF]/28 group-hover:bg-[#76C7FF]/80'
                }`}
              />
              <span className="pointer-events-none absolute right-6 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 font-mono text-[10px] tracking-[0.16em] uppercase text-[#F5F8FF]/85 bg-[#050B18]/85 border border-[#76C7FF]/25 rounded-md px-2 py-0.5 whitespace-nowrap">
                {sec.label}
              </span>
            </button>
          );
        })}
      </aside>

      {/* Return to Top floating button */}
      <AnimatePresence>
        {progress > 0.14 && (
          <motion.button
            initial={{ opacity: 0, scale: 0.85, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 12 }}
            transition={{ duration: 0.25 }}
            type="button"
            onClick={() => onNavigate('home')}
            aria-label="Return to top"
            className="fixed bottom-6 right-5 z-30 glass-nav w-11 h-11 rounded-full flex items-center justify-center text-[#76C7FF] hover:text-[#F5F8FF] hover:border-[#76C7FF]/60 hover:shadow-[0_0_24px_rgba(41,121,255,0.45)] transition-all"
          >
            <ArrowUp size={18} />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
