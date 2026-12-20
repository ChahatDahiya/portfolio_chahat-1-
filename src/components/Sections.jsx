import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Check,
  Copy,
  Globe2,
  Mail,
  Mic2,
  Network,
  Route,
  Sparkles,
  ExternalLink,
  Github,
  Linkedin,
  Layers,
  BadgeCheck,
} from 'lucide-react';
import {
  PROFILE,
  SOCIAL_LINKS,
  PROJECTS,
  EXPERIENCES,
  MUN_ROLES,
  MUN_SPEAKING,
  ACHIEVEMENTS,
  SKILL_CLUSTERS,
  CONTACT,
} from '../data/portfolio';
import { sceneState } from '../utils/sceneState';

const reveal = {
  initial: { opacity: 0, y: 26 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.16 },
  transition: { duration: 0.72, ease: [0.22, 1, 0.36, 1] },
};

/* =====================================================================
 * A. HERO — ENTER MY WORLD
 * =================================================================== */
export function HeroSection({ onNavigate, ready }) {
  return (
    <section
      id="home"
      className="relative min-h-screen w-full flex flex-col justify-center px-6 sm:px-10 lg:px-16 pt-28 pb-16"
    >
      <div className="w-full max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
          className="max-w-xl lg:max-w-2xl"
        >
          <div className="inline-flex items-center gap-2.5 glass-pill rounded-full px-4 py-1.5 mb-7">
            <span className="w-1.5 h-1.5 rounded-full bg-[#76C7FF] shadow-[0_0_8px_#76C7FF]" />
            <span className="font-mono text-[10px] sm:text-[11px] tracking-[0.22em] uppercase text-[#F5F8FF]/90">
              {PROFILE.yearLabel} · {PROFILE.institution}
            </span>
          </div>

          <h1 className="font-display font-bold text-6xl sm:text-7xl lg:text-[6.2rem] leading-[0.94] tracking-[-0.03em] text-gradient-silver">
            {PROFILE.name}
          </h1>

          <p className="mt-5 font-display text-xl sm:text-2xl lg:text-[1.75rem] leading-[1.3] font-medium text-[#F5F8FF]/95 max-w-xl">
            {PROFILE.tagline}
          </p>

          <div className="mt-5 space-y-1 text-sm sm:text-base text-[#F5F8FF]/68 font-light">
            <p>{PROFILE.role}</p>
            <p className="text-[#76C7FF]">{PROFILE.institution}</p>
          </div>

          {/* Identity Pillars */}
          <div className="mt-6 flex flex-wrap gap-2">
            {PROFILE.identityPillars.map((pillar) => (
              <span
                key={pillar}
                className="font-mono text-[11px] tracking-[0.12em] uppercase px-3 py-1 rounded-full bg-[#08152B]/70 border border-[#76C7FF]/22 text-[#F5F8FF]/82"
              >
                {pillar}
              </span>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="btn-primary-electric rounded-full px-7 py-3.5 text-xs sm:text-sm font-medium tracking-[0.14em] uppercase flex items-center gap-2.5"
            >
              <span>Explore My World</span>
              <ArrowRight size={15} />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="btn-secondary-glass rounded-full px-7 py-3.5 text-xs sm:text-sm font-medium tracking-[0.14em] uppercase"
            >
              View My Work
            </button>
          </div>

          {/* Quick Hyperlinks: GitHub, LinkedIn, Email */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href={SOCIAL_LINKS.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 glass-pill rounded-full px-4 py-2 text-xs text-[#F5F8FF]/85 hover:text-[#76C7FF] hover:border-[#76C7FF]/55 transition-all"
            >
              <Github size={14} className="text-[#76C7FF]" />
              <span>GitHub</span>
            </a>
            <a
              href={SOCIAL_LINKS.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 glass-pill rounded-full px-4 py-2 text-xs text-[#F5F8FF]/85 hover:text-[#76C7FF] hover:border-[#76C7FF]/55 transition-all"
            >
              <Linkedin size={14} className="text-[#76C7FF]" />
              <span>LinkedIn</span>
            </a>
            <a
              href={SOCIAL_LINKS.mailto}
              className="inline-flex items-center gap-2 glass-pill rounded-full px-4 py-2 text-xs text-[#F5F8FF]/85 hover:text-[#76C7FF] hover:border-[#76C7FF]/55 transition-all"
            >
              <Mail size={14} className="text-[#76C7FF]" />
              <span>{SOCIAL_LINKS.email}</span>
            </a>
          </div>
        </motion.div>
      </div>

      {/* Scroll Indicator */}
      <button
        type="button"
        onClick={() => onNavigate('about')}
        aria-label="Scroll to About section"
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2.5 group"
      >
        <span className="font-mono text-[10px] tracking-[0.26em] uppercase text-[#F5F8FF]/55 group-hover:text-[#76C7FF] transition-colors">
          Scroll to Enter
        </span>
        <span className="relative w-[1px] h-10 bg-[#76C7FF]/22 overflow-hidden">
          <span className="scroll-line-animate absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-transparent via-[#76C7FF] to-[#F5F8FF]" />
        </span>
      </button>
    </section>
  );
}

/* =====================================================================
 * B. ABOUT — MORE THAN A DEGREE (features Chahat's Portrait)
 * =================================================================== */
export function AboutSection() {
  return (
    <section
      id="about"
      className="relative min-h-screen w-full flex items-center px-6 sm:px-10 lg:px-16 py-28"
    >
      <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        {/* Portrait Glass Frame */}
        <motion.div {...reveal} className="lg:col-span-5 flex justify-center lg:justify-start">
          <div className="relative group w-full max-w-[360px]">
            <div
              className="absolute -inset-4 rounded-[32px] opacity-45 blur-2xl transition-opacity duration-500 group-hover:opacity-75 pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle at 35% 25%, rgba(41, 121, 255, 0.55), rgba(118, 199, 255, 0.14) 60%, transparent 80%)',
              }}
            />

            <div className="relative glass-panel rounded-[28px] p-3 transition-transform duration-500 group-hover:-translate-y-1">
              <span className="absolute top-2 left-2 w-4 h-4 border-t border-l border-[#76C7FF]/70 rounded-tl-lg pointer-events-none" />
              <span className="absolute top-2 right-2 w-4 h-4 border-t border-r border-[#76C7FF]/70 rounded-tr-lg pointer-events-none" />
              <span className="absolute bottom-2 left-2 w-4 h-4 border-b border-l border-[#76C7FF]/70 rounded-bl-lg pointer-events-none" />
              <span className="absolute bottom-2 right-2 w-4 h-4 border-b border-r border-[#76C7FF]/70 rounded-br-lg pointer-events-none" />

              <div className="relative aspect-[4/5] w-full rounded-[20px] overflow-hidden bg-[#08152B]">
                <img
                  src={PROFILE.photoPath}
                  alt={PROFILE.photoAlt}
                  className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                />
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(5,11,24,0.06) 0%, rgba(5,11,24,0) 50%, rgba(5,11,24,0.68) 100%)',
                  }}
                />
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
                  <div>
                    <p className="font-display font-semibold text-base tracking-[0.12em] text-[#F5F8FF]">
                      {PROFILE.name}
                    </p>
                    <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#76C7FF]">
                      {PROFILE.institution}
                    </p>
                  </div>
                  <span className="glass-pill rounded-full px-2.5 py-1 font-mono text-[9px] tracking-[0.18em] uppercase text-[#F5F8FF]/90">
                    CS & AI
                  </span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Narrative Content */}
        <motion.div
          {...reveal}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
          className="lg:col-span-7"
        >
          <div className="glass-panel rounded-3xl p-7 sm:p-10 edge-glow-hover">
            <p className="section-kicker mb-3">01 · About</p>
            <h2 className="font-display font-bold text-3xl sm:text-4xl lg:text-5xl tracking-[-0.025em] text-gradient-silver">
              More Than A Degree
            </h2>

            <div className="mt-6 space-y-5 text-base sm:text-[1.06rem] leading-[1.78] text-[#F5F8FF]/84 font-light">
              {PROFILE.aboutParagraphs.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>

            <div className="mt-8 pt-6 border-t border-[#76C7FF]/14 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <p className="font-display text-sm sm:text-base font-medium tracking-[0.02em] text-[#76C7FF]">
                {PROFILE.identityLine}
              </p>
              <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#F5F8FF]/50">
                First-Year B.Tech
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* =====================================================================
 * C. PROJECTS — IDEAS INTO REALITY
 * =================================================================== */
export function ProjectsSection() {
  const [selected, setSelected] = useState('nudge-ai');

  const handleFocus = (id) => {
    setSelected(id);
    sceneState.activeProject = id;
  };

  return (
    <section
      id="projects"
      className="relative min-h-[165vh] w-full flex flex-col justify-center px-6 sm:px-10 lg:px-16 py-28"
    >
      <div className="w-full max-w-6xl mx-auto">
        <motion.div {...reveal} className="mb-14 max-w-2xl">
          <p className="section-kicker mb-3">02 · Innovation Lab</p>
          <h2 className="font-display font-bold text-3xl sm:text-5xl tracking-[-0.025em] text-gradient-silver">
            Ideas Into Reality
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#F5F8FF]/68 font-light leading-relaxed">
            Two connected product explorations positioned inside the 3D innovation lab — hover or
            select either project to bring its 3D environment into focus.
          </p>
        </motion.div>

        <div className="space-y-20 lg:space-y-28">
          {PROJECTS.map((project, idx) => {
            const isNudge = project.id === 'nudge-ai';
            const isActive = selected === project.id;
            return (
              <motion.article
                key={project.id}
                {...reveal}
                onMouseEnter={() => handleFocus(project.id)}
                onClick={() => handleFocus(project.id)}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
              >
                <div
                  className={`lg:col-span-7 ${
                    idx % 2 === 1 ? 'lg:col-start-6' : 'lg:col-start-1'
                  }`}
                >
                  <div
                    className={`glass-panel rounded-3xl p-7 sm:p-9 cursor-pointer transition-all duration-400 ${
                      isActive
                        ? 'border-[#76C7FF]/45 shadow-[0_28px_80px_-24px_rgba(2,4,10,0.92),0_0_40px_-14px_rgba(41,121,255,0.42)]'
                        : 'hover:border-[#76C7FF]/30'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                      <div className="flex items-center gap-3">
                        <span className="w-10 h-10 rounded-xl bg-[#2979FF]/18 border border-[#76C7FF]/35 flex items-center justify-center text-[#76C7FF]">
                          {isNudge ? <Network size={19} /> : <Route size={19} />}
                        </span>
                        <div>
                          <span className="font-mono text-[10px] tracking-[0.22em] text-[#76C7FF]">
                            PROJECT {project.number}
                          </span>
                          <h3 className="font-display font-bold text-2xl sm:text-3xl tracking-[-0.02em] text-[#F5F8FF]">
                            {project.name}
                          </h3>
                        </div>
                      </div>
                      <span className="glass-pill rounded-full px-3.5 py-1 font-mono text-[10px] tracking-[0.14em] uppercase text-[#76C7FF]">
                        {project.usp}
                      </span>
                    </div>

                    <p className="font-mono text-[11px] tracking-[0.12em] uppercase text-[#F5F8FF]/55 mb-4">
                      {project.category}
                    </p>

                    <p className="text-sm sm:text-base text-[#F5F8FF]/85 leading-relaxed mb-6">
                      {project.summary}
                    </p>

                    {/* Connected Source Pills / Hyperlinks */}
                    <div className="flex flex-wrap gap-2 mb-6">
                      {project.sources.map((src) =>
                        src.href ? (
                          <a
                            key={src.label}
                            href={src.href}
                            target={src.label === 'Gmail' ? undefined : '_blank'}
                            rel={src.label === 'Gmail' ? undefined : 'noopener noreferrer'}
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#102746]/70 border border-[#76C7FF]/35 hover:border-[#76C7FF]/75 hover:bg-[#2979FF]/22 px-3 py-1 text-xs text-[#F5F8FF] transition-all"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-[#76C7FF]" />
                            <span>{src.label}</span>
                            <ExternalLink size={11} className="text-[#76C7FF]" />
                          </a>
                        ) : (
                          <span
                            key={src.label}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#102746]/65 border border-[#76C7FF]/28 px-3 py-1 text-xs text-[#F5F8FF]/88"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-[#76C7FF]" />
                            {src.label}
                          </span>
                        )
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-5 border-t border-[#76C7FF]/14">
                      <div>
                        <h4 className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#76C7FF] mb-1.5">
                          Problem
                        </h4>
                        <p className="text-xs sm:text-[0.86rem] leading-relaxed text-[#F5F8FF]/72">
                          {project.problem}
                        </p>
                      </div>
                      <div>
                        <h4 className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#76C7FF] mb-1.5">
                          Solution
                        </h4>
                        <p className="text-xs sm:text-[0.86rem] leading-relaxed text-[#F5F8FF]/72">
                          {project.solution}
                        </p>
                      </div>
                      <div>
                        <h4 className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#76C7FF] mb-1.5">
                          User Value
                        </h4>
                        <p className="text-xs sm:text-[0.86rem] leading-relaxed text-[#F5F8FF]/72">
                          {project.userValue}
                        </p>
                      </div>
                      <div>
                        <h4 className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#76C7FF] mb-1.5">
                          Contribution
                        </h4>
                        <p className="text-xs sm:text-[0.86rem] leading-relaxed text-[#F5F8FF]/72">
                          {project.contribution}
                        </p>
                      </div>
                    </div>

                    <p className="mt-5 pt-4 border-t border-[#76C7FF]/10 font-mono text-[10px] text-[#F5F8FF]/45 tracking-wide">
                      {project.technologiesNote}
                    </p>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* =====================================================================
 * D. EXPERIENCE & LEADERSHIP
 * =================================================================== */
export function ExperienceSection() {
  return (
    <section
      id="experience"
      className="relative min-h-screen w-full flex items-center px-6 sm:px-10 lg:px-16 py-28"
    >
      <div className="w-full max-w-6xl mx-auto">
        <motion.div {...reveal} className="mb-14 text-center max-w-2xl mx-auto">
          <p className="section-kicker mb-3">03 · Experience & Leadership</p>
          <h2 className="font-display font-bold text-3xl sm:text-5xl tracking-[-0.025em] text-gradient-silver">
            Leading With Ownership
          </h2>
        </motion.div>

        <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          <div
            aria-hidden="true"
            className="hidden lg:block absolute left-1/2 top-4 bottom-4 w-[1px] -translate-x-1/2 bg-gradient-to-b from-transparent via-[#76C7FF]/45 to-transparent"
          />

          {EXPERIENCES.map((exp, idx) => (
            <motion.div
              key={exp.id}
              {...reveal}
              transition={{ duration: 0.72, delay: idx * 0.12 }}
              className={`glass-panel rounded-3xl p-7 sm:p-9 edge-glow-hover relative ${
                idx === 1 ? 'lg:mt-16' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-4 mb-5">
                <span className="glass-pill rounded-full px-3 py-1 font-mono text-[10px] tracking-[0.16em] uppercase text-[#76C7FF]">
                  {exp.tag}
                </span>
                <span className="font-mono text-xs text-[#76C7FF]/60">0{idx + 1}</span>
              </div>

              <h3 className="font-display font-bold text-xl sm:text-2xl tracking-[-0.015em] text-[#F5F8FF]">
                {exp.organization}
              </h3>
              <p className="mt-1.5 text-sm sm:text-base font-medium text-[#76C7FF]">
                {exp.role}
              </p>

              <ul className="mt-6 space-y-3">
                {exp.highlights.map((item, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 text-sm leading-relaxed text-[#F5F8FF]/78 font-light"
                  >
                    <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#2979FF] shadow-[0_0_8px_#76C7FF] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =====================================================================
 * E. MUN CHRONICLES
 * =================================================================== */
export function MunSection() {
  return (
    <section
      id="mun"
      className="relative min-h-screen w-full flex items-center px-6 sm:px-10 lg:px-16 py-28"
    >
      <div className="w-full max-w-6xl mx-auto">
        <motion.div {...reveal} className="mb-12 max-w-2xl">
          <div className="inline-flex items-center gap-2 section-kicker mb-3">
            <Globe2 size={14} className="text-[#76C7FF]" />
            <span>04 · MUN Chronicles</span>
          </div>
          <h2 className="font-display font-bold text-3xl sm:text-5xl tracking-[-0.025em] text-gradient-silver">
            Diplomacy & Discourse
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-4">
            {MUN_ROLES.map((item, idx) => (
              <motion.div
                key={item.id}
                {...reveal}
                transition={{ duration: 0.65, delay: idx * 0.08 }}
                className="glass-panel rounded-2xl p-6 edge-glow-hover"
              >
                <div className="flex items-center justify-between gap-3 mb-2">
                  <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#76C7FF]">
                    Role 0{idx + 1}
                  </span>
                  <span className="w-2 h-2 rounded-full bg-[#76C7FF] shadow-[0_0_10px_#2979FF]" />
                </div>
                <h3 className="font-display font-semibold text-lg text-[#F5F8FF]">
                  {item.conference}
                </h3>
                <p className="mt-1 text-sm font-medium text-[#76C7FF]">{item.role}</p>
                <p className="mt-0.5 text-xs text-[#F5F8FF]/62">{item.committee}</p>
              </motion.div>
            ))}
          </div>

          <motion.div
            {...reveal}
            transition={{ duration: 0.72, delay: 0.14 }}
            className="lg:col-span-7 glass-panel rounded-3xl p-7 sm:p-10 edge-glow-hover"
          >
            <div className="flex items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-[#2979FF]/20 border border-[#76C7FF]/35 flex items-center justify-center text-[#76C7FF]">
                  <Mic2 size={18} />
                </span>
                <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#76C7FF]">
                  Public Speaking & Debating
                </span>
              </div>

              <div className="flex items-center gap-1 h-6" aria-hidden="true">
                {[0.5, 0.9, 0.65, 1, 0.7, 0.45, 0.8].map((h, i) => (
                  <span
                    key={i}
                    className="w-[3px] rounded-full bg-gradient-to-t from-[#2979FF] to-[#76C7FF]"
                    style={{
                      height: `${h * 22}px`,
                      animation: `wave-pulse ${1.4 + (i % 3) * 0.25}s ease-in-out ${
                        i * 0.12
                      }s infinite`,
                    }}
                  />
                ))}
              </div>
            </div>

            <h3 className="font-display font-bold text-2xl sm:text-3xl leading-[1.2] tracking-[-0.02em] text-gradient-blue">
              {MUN_SPEAKING.heading}
            </h3>

            <p className="mt-5 text-sm sm:text-base leading-[1.78] text-[#F5F8FF]/80 font-light">
              {MUN_SPEAKING.body}
            </p>

            <div className="mt-7 flex flex-wrap gap-2">
              {MUN_SPEAKING.traits.map((trait) => (
                <span
                  key={trait}
                  className="glass-pill rounded-full px-3.5 py-1.5 text-xs text-[#F5F8FF]/88 hover:border-[#76C7FF]/55 hover:bg-[#2979FF]/18 transition-colors"
                >
                  {trait}
                </span>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* =====================================================================
 * F. ACHIEVEMENTS & CERTIFICATIONS
 * =================================================================== */
export function AchievementsSection() {
  return (
    <section
      id="achievements"
      className="relative min-h-screen w-full flex items-center px-6 sm:px-10 lg:px-16 py-28"
    >
      <div className="w-full max-w-6xl mx-auto">
        <motion.div {...reveal} className="mb-12 text-center max-w-2xl mx-auto">
          <p className="section-kicker mb-3">05 · Achievements & Certifications</p>
          <h2 className="font-display font-bold text-3xl sm:text-5xl tracking-[-0.025em] text-gradient-silver">
            Milestones & Credentials
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {ACHIEVEMENTS.map((item, idx) => {
            const isHighlight = idx < 2;
            return (
              <motion.div
                key={item.id}
                {...reveal}
                transition={{ duration: 0.65, delay: idx * 0.06 }}
                className={`glass-panel rounded-2xl p-6 sm:p-7 edge-glow-hover flex flex-col justify-between ${
                  isHighlight ? 'border-[#76C7FF]/32' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-5">
                    <span className="w-10 h-10 rounded-xl bg-[#2979FF]/16 border border-[#76C7FF]/30 flex items-center justify-center text-[#76C7FF]">
                      {isHighlight ? <Award size={19} /> : <BadgeCheck size={19} />}
                    </span>
                    <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#76C7FF]/80">
                      {item.type}
                    </span>
                  </div>
                  <h3 className="font-display font-semibold text-lg sm:text-xl leading-snug text-[#F5F8FF]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm font-medium text-[#76C7FF]">{item.subtitle}</p>
                </div>

                <p className="mt-5 pt-4 border-t border-[#76C7FF]/12 font-mono text-[11px] tracking-wide text-[#F5F8FF]/62">
                  {item.issuer}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* =====================================================================
 * G. SKILLS & INTERESTS (Interactive Constellation)
 * =================================================================== */
export function SkillsSection() {
  const [activeCluster, setActiveCluster] = useState(null);

  const selectCluster = (id) => {
    const next = activeCluster === id ? null : id;
    setActiveCluster(next);
    sceneState.activeSkillCluster = next;
  };

  return (
    <section
      id="skills"
      className="relative min-h-screen w-full flex items-center px-6 sm:px-10 lg:px-16 py-28"
    >
      <div className="w-full max-w-6xl mx-auto">
        <motion.div {...reveal} className="mb-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 section-kicker mb-3">
            <Layers size={14} className="text-[#76C7FF]" />
            <span>06 · Skills Constellation</span>
          </div>
          <h2 className="font-display font-bold text-3xl sm:text-5xl tracking-[-0.025em] text-gradient-silver">
            Capabilities & Interests
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#F5F8FF]/68 font-light">
            Select any cluster to illuminate its corresponding node group inside the 3D
            constellation.
          </p>
        </motion.div>

        <div className="flex flex-wrap gap-2.5 mb-10">
          <button
            type="button"
            onClick={() => selectCluster(null)}
            className={`px-4 py-2 rounded-full text-xs font-mono tracking-[0.14em] uppercase transition-all ${
              activeCluster === null
                ? 'bg-[#2979FF]/28 border border-[#76C7FF]/55 text-[#F5F8FF] shadow-[0_0_20px_rgba(41,121,255,0.3)]'
                : 'glass-pill text-[#F5F8FF]/65 hover:text-[#F5F8FF]'
            }`}
          >
            All Clusters
          </button>
          {SKILL_CLUSTERS.map((c) => {
            const isActive = activeCluster === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => selectCluster(c.id)}
                className={`px-4 py-2 rounded-full text-xs font-mono tracking-[0.12em] uppercase transition-all ${
                  isActive
                    ? 'bg-[#2979FF]/30 border border-[#76C7FF]/65 text-[#F5F8FF] shadow-[0_0_24px_rgba(41,121,255,0.38)]'
                    : 'glass-pill text-[#F5F8FF]/68 hover:text-[#76C7FF]'
                }`}
              >
                {c.name}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SKILL_CLUSTERS.map((cluster, idx) => {
            const isSelected = activeCluster === cluster.id;
            const isDimmed = activeCluster && !isSelected;
            return (
              <motion.div
                key={cluster.id}
                {...reveal}
                transition={{ duration: 0.65, delay: idx * 0.06 }}
                onClick={() => selectCluster(cluster.id)}
                className={`glass-panel rounded-2xl p-6 cursor-pointer transition-all duration-300 ${
                  isSelected
                    ? 'border-[#76C7FF]/60 shadow-[0_0_34px_rgba(41,121,255,0.34)] -translate-y-0.5'
                    : isDimmed
                    ? 'opacity-45 hover:opacity-85'
                    : 'edge-glow-hover'
                }`}
              >
                <div className="flex items-center gap-2.5 mb-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{
                      backgroundColor: cluster.color,
                      boxShadow: `0 0 12px ${cluster.color}`,
                    }}
                  />
                  <h3 className="font-display font-semibold text-lg text-[#F5F8FF]">
                    {cluster.name}
                  </h3>
                </div>
                <p className="text-xs text-[#F5F8FF]/58 mb-5">{cluster.description}</p>
                <div className="flex flex-wrap gap-2">
                  {cluster.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg bg-[#08152B]/75 border border-[#76C7FF]/20 px-3 py-1.5 text-xs text-[#F5F8FF]/88"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* =====================================================================
 * H. CONTACT — LET'S CONNECT
 * =================================================================== */
export function ContactSection() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async (value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const getIcon = (id) => {
    if (id === 'email') return <Mail size={19} />;
    if (id === 'linkedin') return <Linkedin size={19} />;
    return <Github size={19} />;
  };

  return (
    <section
      id="contact"
      className="relative min-h-screen w-full flex flex-col justify-between px-6 sm:px-10 lg:px-16 pt-28 pb-10"
    >
      <div className="flex-1 flex items-center justify-center">
        <motion.div
          {...reveal}
          className="glass-panel rounded-[32px] p-8 sm:p-12 lg:p-14 max-w-3xl w-full text-center edge-glow-hover"
        >
          <div className="inline-flex items-center gap-2 glass-pill rounded-full px-4 py-1.5 mb-6">
            <Sparkles size={13} className="text-[#76C7FF]" />
            <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#76C7FF]">
              07 · Let&apos;s Connect
            </span>
          </div>

          <h2 className="font-display font-bold text-3xl sm:text-5xl leading-[1.08] tracking-[-0.025em] text-gradient-silver">
            {CONTACT.heading}
          </h2>

          <p className="mt-5 text-sm sm:text-base leading-[1.78] text-[#F5F8FF]/78 font-light max-w-xl mx-auto">
            {CONTACT.body}
          </p>

          <div className="mt-9 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
            {CONTACT.links.map((link) => (
              <a
                key={link.id}
                href={link.href}
                target={link.id === 'email' ? undefined : '_blank'}
                rel={link.id === 'email' ? undefined : 'noopener noreferrer'}
                className="glass-panel-subtle rounded-2xl p-5 edge-glow-hover flex flex-col justify-between gap-4 group"
              >
                <div className="flex items-center justify-between">
                  <span className="w-9 h-9 rounded-xl bg-[#2979FF]/18 border border-[#76C7FF]/32 flex items-center justify-center text-[#76C7FF]">
                    {getIcon(link.id)}
                  </span>
                  <ExternalLink size={14} className="text-[#76C7FF]/70 group-hover:text-[#F5F8FF] transition-colors" />
                </div>

                <div>
                  <p className="font-display font-semibold text-sm text-[#F5F8FF]">
                    {link.label}
                  </p>
                  <p className="mt-1 font-mono text-[10px] text-[#F5F8FF]/62 break-all">
                    {link.value}
                  </p>
                </div>

                {link.id === 'email' && (
                  <div className="pt-2 border-t border-[#76C7FF]/12 flex items-center justify-between">
                    <span className="text-xs text-[#76C7FF]">Send Mail</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleCopyEmail(link.value);
                      }}
                      className="inline-flex items-center gap-1 text-xs text-[#F5F8FF]/65 hover:text-[#76C7FF] transition-colors"
                    >
                      {copied ? <Check size={13} className="text-[#76C7FF]" /> : <Copy size={13} />}
                      <span>{copied ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                )}
              </a>
            ))}
          </div>
        </motion.div>
      </div>

      <footer className="mt-14 pt-6 border-t border-[#76C7FF]/12 max-w-6xl w-full mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#F5F8FF]/55">
        <p className="font-display tracking-wide">{CONTACT.footer}</p>
        <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#76C7FF]/75">
          {PROFILE.identityPillars.join(' · ')}
        </p>
      </footer>
    </section>
  );
}
