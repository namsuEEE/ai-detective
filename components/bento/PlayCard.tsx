'use client';
import { useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';

export default function PlayCard() {
  const cardRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const openModal = useGameStore((s) => s.openModal);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current || !glowRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    glowRef.current.style.setProperty('--gx', `${x}%`);
    glowRef.current.style.setProperty('--gy', `${y}%`);

    // 3D tilt
    const tiltX = ((e.clientY - rect.top) / rect.height - 0.5) * -8;
    const tiltY = ((e.clientX - rect.left) / rect.width - 0.5) * 8;
    cardRef.current.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(1.02)`;
  }, []);

  const handleMouseLeave = useCallback(() => {
    if (!cardRef.current) return;
    cardRef.current.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)';
  }, []);

  return (
    <motion.div
      className="bento-card bento-play scanlines"
      style={{ minHeight: 320, cursor: 'none' }}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1] }}
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Radial cursor glow */}
      <div ref={glowRef} className="play-card-glow" />

      {/* Background grid lines */}
      <div className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: 'linear-gradient(rgba(124,106,247,1) 1px, transparent 1px), linear-gradient(90deg, rgba(124,106,247,1) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />

      {/* Animated corner brackets */}
      {['tl','tr','bl','br'].map(c => (
        <div key={c} className={`absolute w-6 h-6 ${
          c === 'tl' ? 'top-5 left-5 border-t-2 border-l-2' :
          c === 'tr' ? 'top-5 right-5 border-t-2 border-r-2' :
          c === 'bl' ? 'bottom-5 left-5 border-b-2 border-l-2' :
          'bottom-5 right-5 border-b-2 border-r-2'
        } border-[rgba(124,106,247,0.4)] rounded-none opacity-60`} />
      ))}

      <div className="relative z-10 flex flex-col justify-between h-full p-10">
        {/* Top row */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-[#34d399] animate-pulse" />
            <span className="font-mono text-xs text-[var(--text-muted)] tracking-widest uppercase">
              System Active
            </span>
          </div>
          <span className="font-mono text-xs text-[var(--text-muted)] tracking-widest">
            v2.4.1 — CLASSIFIED
          </span>
        </div>

        {/* Center hero text */}
        <div className="flex flex-col items-start gap-6 py-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
          >
            <p className="font-mono text-xs text-[var(--accent-secondary)] tracking-[0.3em] uppercase mb-3">
              Case Files — Restricted Access
            </p>
            <h1
              className="font-display text-[clamp(3rem,7vw,6rem)] font-bold leading-[0.9] text-gradient glitch"
              data-text="AI DETECTIVE"
            >
              AI DETECTIVE
            </h1>
          </motion.div>

          <motion.p
            className="text-[var(--text-secondary)] text-lg max-w-xl leading-relaxed"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.6 }}
          >
            Analyze evidence. Interrogate suspects. Expose the truth.
            <br />
            <span className="text-[var(--text-muted)] text-sm">
              Three cases. One detective. No room for error.
            </span>
          </motion.p>

          <motion.div
            className="flex items-center gap-4"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.5 }}
          >
            <button
              className="btn-primary text-base px-8 py-4 animate-pulse-glow"
              onClick={openModal}
              data-magnetic
            >
              <span>Open Case Files</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </button>
            <div className="flex items-center gap-2 text-[var(--text-muted)] text-sm font-mono">
              <span className="text-[var(--accent-secondary)]">3</span> active cases
            </div>
          </motion.div>
        </div>

        {/* Bottom row stats */}
        <div className="flex items-center gap-8 border-t border-[var(--border-subtle)] pt-5">
          {[
            { label: 'Case Files', value: '3' },
            { label: 'Suspects', value: '8+' },
            { label: 'Evidence Items', value: '13' },
            { label: 'Possible Endings', value: '9' },
          ].map((s) => (
            <div key={s.label} className="flex flex-col gap-1">
              <span className="font-display text-xl font-bold text-[var(--text-primary)]">{s.value}</span>
              <span className="font-mono text-xs text-[var(--text-muted)] uppercase tracking-wider">{s.label}</span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
