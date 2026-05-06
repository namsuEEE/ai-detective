'use client';
import { motion } from 'framer-motion';

const SKILLS = [
  { label: 'Next.js', level: 95 },
  { label: 'TypeScript', level: 90 },
  { label: 'Game Systems', level: 85 },
  { label: 'UI/UX Design', level: 88 },
];

export default function AboutCard() {
  return (
    <motion.div
      className="bento-card bento-about"
      style={{ minHeight: 220 }}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.35, ease: [0.4, 0, 0.2, 1] }}
      whileHover={{ borderColor: 'rgba(124,106,247,0.3)' }}
    >
      <div className="p-7 h-full flex flex-col gap-5">
        <div>
          <p className="font-mono text-[10px] text-[var(--text-muted)] uppercase tracking-widest mb-1">Creator</p>
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">About</h2>
        </div>

        {/* Avatar + Bio */}
        <div className="flex items-start gap-4">
          <motion.div
            className="w-14 h-14 rounded-xl flex-shrink-0 flex items-center justify-center text-2xl font-bold font-display text-[var(--accent-primary)] border border-[var(--border-accent)]"
            style={{ background: 'rgba(124,106,247,0.1)' }}
            whileHover={{ rotate: [0, -5, 5, -3, 0] }}
            transition={{ duration: 0.5 }}
          >
            🕵️
          </motion.div>
          <div>
            <p className="font-semibold text-sm text-[var(--text-primary)] mb-1">AI Detective Project</p>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              A premium full-stack interactive game built to showcase advanced
              frontend engineering, game systems design, and immersive UX.
            </p>
          </div>
        </div>

        {/* Skill bars */}
        <div className="flex flex-col gap-2.5 mt-auto">
          {SKILLS.map((sk, i) => (
            <div key={sk.label} className="flex items-center gap-3">
              <span className="font-mono text-[10px] text-[var(--text-muted)] w-20 flex-shrink-0">{sk.label}</span>
              <div className="progress-bar flex-1">
                <motion.div
                  className="progress-fill"
                  initial={{ width: 0 }}
                  animate={{ width: `${sk.level}%` }}
                  transition={{ duration: 1, delay: 0.5 + i * 0.1, ease: [0.4, 0, 0.2, 1] }}
                />
              </div>
              <span className="font-mono text-[10px] text-[var(--text-muted)] w-6 text-right">{sk.level}</span>
            </div>
          ))}
        </div>

        {/* Tech tags */}
        <div className="flex flex-wrap gap-1.5">
          {['Next.js', 'Framer Motion', 'Zustand', 'TypeScript'].map(t => (
            <span
              key={t}
              className="font-mono text-[10px] text-[var(--text-muted)] border border-[var(--border-subtle)] px-2 py-0.5 rounded"
            >
              {t}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
