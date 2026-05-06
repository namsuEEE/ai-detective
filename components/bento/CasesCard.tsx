'use client';
import { motion } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { SaveEngine } from '@/engine/SaveEngine';

const CASES = [
  {
    id: 'case-001',
    title: 'The Midnight Signal',
    subtitle: 'A cryptic transmission. A missing engineer.',
    difficulty: 'easy',
    tags: ['Cyber', 'Corporate'],
    icon: '📡',
    color: '#34d399',
  },
  {
    id: 'case-002',
    title: 'Eclipse Protocol',
    subtitle: "A senator's aide is dead. The alibi is perfect.",
    difficulty: 'medium',
    tags: ['Political', 'Murder'],
    icon: '🏛️',
    color: '#fbbf24',
  },
  {
    id: 'case-003',
    title: 'The Last Variable',
    subtitle: 'An AI went silent. Its creator is a suspect.',
    difficulty: 'hard',
    tags: ['AI', 'Tech'],
    icon: '🤖',
    color: '#f87171',
  },
];

export default function CasesCard() {
  const openModal = useGameStore((s) => s.openModal);

  return (
    <motion.div
      className="bento-card bento-cases"
      style={{ minHeight: 240 }}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.15, ease: [0.4, 0, 0.2, 1] }}
    >
      <div className="p-7 h-full flex flex-col gap-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <p className="font-mono text-[10px] text-[var(--text-muted)] uppercase tracking-widest mb-1">
              Active Investigations
            </p>
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Case Files
            </h2>
          </div>
          <div className="w-8 h-8 rounded-full bg-[rgba(124,106,247,0.1)] border border-[var(--border-accent)] flex items-center justify-center">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
            </svg>
          </div>
        </div>

        {/* Case list */}
        <div className="flex flex-col gap-3 flex-1">
          {CASES.map((c, i) => {
            const hasSave = typeof window !== 'undefined' && SaveEngine.hasSave(c.id);
            return (
              <motion.button
                key={c.id}
                className="flex items-center gap-4 p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-left w-full group"
                whileHover={{ x: 4, borderColor: 'rgba(124,106,247,0.35)', backgroundColor: 'var(--bg-card-hover)' }}
                transition={{ duration: 0.15 }}
                onClick={openModal}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                style={{ transitionDelay: `${i * 0.05}s` }}
              >
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center text-xl flex-shrink-0"
                  style={{ background: `${c.color}18`, border: `1px solid ${c.color}33` }}
                >
                  {c.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-semibold text-sm text-[var(--text-primary)] truncate">{c.title}</span>
                    {hasSave && (
                      <span className="font-mono text-[9px] text-[var(--accent-secondary)] border border-[rgba(94,234,212,0.25)] px-1.5 py-0.5 rounded uppercase tracking-wider flex-shrink-0">
                        Saved
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--text-muted)] truncate">{c.subtitle}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className={`badge badge-${c.difficulty}`}>
                    {c.difficulty}
                  </span>
                  <svg
                    className="text-[var(--text-muted)] opacity-0 group-hover:opacity-100 transition-opacity"
                    width="14" height="14" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" strokeWidth="2"
                  >
                    <path d="M5 12h14M12 5l7 7-7 7"/>
                  </svg>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
