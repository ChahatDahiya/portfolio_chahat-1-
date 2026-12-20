import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import UniverseCanvas from './scene/UniverseCanvas';
import BlueSunLoader from './components/BlueSunLoader';
import Navbar from './components/Navbar';
import ErrorBoundary from './components/ErrorBoundary';
import CosmicFallback from './components/CosmicFallback';
import {
  HeroSection,
  AboutSection,
  ProjectsSection,
  ExperienceSection,
  MunSection,
  AchievementsSection,
  SkillsSection,
  ContactSection,
} from './components/Sections';
import { SECTIONS } from './data/portfolio';
import {
  checkWebGLSupport,
  LIGHTNING_THRESHOLDS,
  sceneState,
} from './utils/sceneState';

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

export default function App() {
  const [loaderVisible, setLoaderVisible] = useState(true);
  const [loadProgress, setLoadProgress] = useState(18);
  const [activeSection, setActiveSection] = useState('home');
  const [scrollPct, setScrollPct] = useState(0);
  const [webglOk, setWebglOk] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  const lastProgressRef = useRef(0);
  const wrapperRef = useRef(null);
  const sceneReadyRef = useRef(false);

  // Detect WebGL, mobile viewport, and reduced-motion preference
  useEffect(() => {
    const supported = checkWebGLSupport();
    setWebglOk(supported);

    const updateViewport = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      sceneState.isMobile = mobile;
    };
    updateViewport();
    window.addEventListener('resize', updateViewport);

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    sceneState.reducedMotion = mq.matches;
    const handleMq = (e) => {
      sceneState.reducedMotion = e.matches;
    };
    mq.addEventListener?.('change', handleMq);

    return () => {
      window.removeEventListener('resize', updateViewport);
      mq.removeEventListener?.('change', handleMq);
    };
  }, []);

  // Meaningful staged loader progress + safe cap so it never hangs
  useEffect(() => {
    let raf;
    let alive = true;
    const tick = () => {
      if (!alive) return;
      setLoadProgress((prev) => {
        if (sceneReadyRef.current) return 100;
        const next = prev + (92 - prev) * 0.08;
        return Math.min(92, next);
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    // Fallback: dismiss loader quickly even if WebGL is unavailable or slow
    const fallbackTimer = setTimeout(() => {
      sceneReadyRef.current = true;
      setLoadProgress(100);
      setTimeout(() => setLoaderVisible(false), 320);
    }, 2400);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      clearTimeout(fallbackTimer);
    };
  }, []);

  const handleSceneReady = useCallback(() => {
    if (sceneReadyRef.current) return;
    sceneReadyRef.current = true;
    setLoadProgress(100);
    setTimeout(() => setLoaderVisible(false), 360);
  }, []);

  // Pointer parallax tracking
  useEffect(() => {
    const onMove = (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      sceneState.pointerX = nx;
      sceneState.pointerY = ny;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  // GSAP ScrollTrigger synchronizing continuous 3D camera + lightning transition pulses
  useEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: wrapperRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.35,
        onUpdate: (self) => {
          const p = self.progress;
          const prev = lastProgressRef.current;
          sceneState.scrollProgress = p;
          sceneState.scrollVelocity = p - prev;
          setScrollPct(p);

          // Trigger delicate signature blue lightning pulse when crossing transition thresholds
          if (!sceneState.reducedMotion && Math.abs(p - prev) > 0.0005) {
            LIGHTNING_THRESHOLDS.forEach((th, idx) => {
              const crossed =
                (prev < th && p >= th) || (prev > th && p <= th);
              if (crossed) {
                sceneState.lightningPulse = 1.0;
                sceneState.lightningZoneIndex = idx + 1;
              }
            });
          }

          lastProgressRef.current = p;

          // Keep active project synced organically while scrolling through Projects
          if (p > 0.24 && p < 0.36) {
            sceneState.activeProject = 'nudge-ai';
          } else if (p >= 0.36 && p < 0.5) {
            sceneState.activeProject = 'margsync';
          }
        },
      });

      // Active-section tracking for floating navigation
      SECTIONS.forEach((sec) => {
        const el = document.getElementById(sec.id);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: 'top 48%',
          end: 'bottom 48%',
          onEnter: () => {
            setActiveSection(sec.id);
            sceneState.activeSection = sec.id;
          },
          onEnterBack: () => {
            setActiveSection(sec.id);
            sceneState.activeSection = sec.id;
          },
        });
      });
    }, wrapperRef);

    return () => ctx.revert();
  }, []);

  // Smooth camera-based section navigation
  const navigateToSection = useCallback((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (sceneState.reducedMotion) {
      el.scrollIntoView({ behavior: 'auto' });
      return;
    }
    gsap.to(window, {
      duration: 1.05,
      scrollTo: { y: el, autoKill: true },
      ease: 'power3.inOut',
    });
  }, []);

  return (
    <div ref={wrapperRef} className="relative min-h-screen bg-[#050B18] text-[#F5F8FF] overflow-x-hidden">
      {/* Custom Blue Nuclear Sun Loading Experience */}
      <BlueSunLoader visible={loaderVisible} progress={loadProgress} />

      {/* Live 3D Universe Background or Graceful Fallback */}
      {webglOk ? (
        <ErrorBoundary fallback={<CosmicFallback />} onError={() => setWebglOk(false)}>
          <UniverseCanvas onReady={handleSceneReady} isMobile={isMobile} />
        </ErrorBoundary>
      ) : (
        <CosmicFallback />
      )}

      {/* Floating Glass Navigation + Progress + Return to Top */}
      <Navbar
        activeSection={activeSection}
        progress={scrollPct}
        onNavigate={navigateToSection}
      />

      {/* Scroll-Driven Dimensional Sections */}
      <main className="relative z-10">
        <HeroSection onNavigate={navigateToSection} ready={!loaderVisible} />
        <AboutSection />
        <ProjectsSection />
        <ExperienceSection />
        <MunSection />
        <AchievementsSection />
        <SkillsSection />
        <ContactSection />
      </main>
    </div>
  );
}
