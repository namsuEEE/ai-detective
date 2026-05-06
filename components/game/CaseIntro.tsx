'use client';
import { motion } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';

export default function CaseIntro() {
  const { caseData, setPhase } = useGameStore();
  if (!caseData) return null;

  const c = caseData as Record<string, unknown>;
  const suspects = c.suspects as { name: string; role: string; color: string; avatar: string }[];

  return (
    <div className="min-h-full flex flex-col items-center justify-center py-16 px-8">
      <div className="max-w-2xl w-full flex flex-col gap-8">

        {/* Classification stamp */}
        <motion.div
          className="flex items-center gap-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div className="border-2 border-[var(--accent-danger)] px-3 py-1 rounded font-mono text-xs font-bold text-[var(--accent-danger)] tracking-widest uppercase">
            Classified
          </div>
          <div className="h-px flex-1 bg-gradient-to-r from-[var(--accent-danger)] to-transparent opacity-30" />
          <span className="font-mono text-xs text-[var(--text-muted)]">{c.setting as string}</span>
        </motion.div>

        {/* Dossier header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          <p className="font-mono text-xs text-[var(--accent-secondary)] tracking-widest uppercase mb-2">
            Case File — {c.id as string}
          </p>
          <h2 className="font-display text-4xl md:text-5xl font-bold text-[var(--text-primary)] mb-3">
            {c.title as string}
          </h2>
          <p className="text-[var(--text-secondary)] text-lg italic leading-relaxed">
            {c.synopsis as string}
          </p>
        </motion.div>

        {/* Your role */}
        <motion.div
          className="bg-[var(--bg-elevated)] border border-[var(--border-default)] rounded-xl p-5 flex items-start gap-4"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          <div className="w-10 h-10 rounded-lg bg-[rgba(124,106,247,0.12)] border border-[var(--border-accent)] flex items-center justify-center text-xl flex-shrink-0">
            🎖️
          </div>
          <div>
            <p className="font-mono text-[10px] text-[var(--text-muted)] uppercase tracking-widest mb-1">Your Assignment</p>
            <p className="font-semibold text-sm text-[var(--text-primary)]">{c.playerRole as string}</p>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              Time limit: {Math.floor((c.timeLimit as number) / 60)} min · Max score: {c.maxScore as number} pts
            </p>
          </div>
        </motion.div>

        {/* Suspects lineup */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55, duration: 0.5 }}
        >
          <p className="font-mono text-[10px] text-[var(--text-muted)] uppercase tracking-widest mb-3">
            Persons of Interest
          </p>
          <div className="flex gap-3 flex-wrap">
            {suspects.map((s, i) => (
              <motion.div
                key={s.name}
                className="flex items-center gap-3 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-xl px-4 py-3"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.65 + i * 0.08 }}
              >
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center font-display font-bold text-sm"
                  style={{ background: `${s.color}18`, color: s.color, border: `1px solid ${s.color}33` }}
                >
                  {s.avatar}
                </div>
                <div>
                  <p className="font-semibold text-xs text-[var(--text-primary)]">{s.name}</p>
                  <p className="font-mono text-[10px] text-[var(--text-muted)]">{s.role}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Objectives */}
        <motion.div
          className="bg-[rgba(124,106,247,0.06)] border border-[var(--border-accent)] rounded-xl p-5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
        >
          <p className="font-mono text-[10px] text-[var(--accent-primary)] uppercase tracking-widest mb-3">Objectives</p>
          <ul className="flex flex-col gap-2">
            {[
              'Examine all available evidence',
              'Interrogate persons of interest',
              'Connect clues on the evidence board',
              'Identify the culprit and their motive',
            ].map((obj, i) => (
              <li key={i} className="flex items-center gap-3 text-sm text-[var(--text-secondary)]">
                <span className="w-5 h-5 rounded-full border border-[var(--border-accent)] flex items-center justify-center font-mono text-[10px] text-[var(--accent-primary)] flex-shrink-0">
                  {i + 1}
                </span>
                {obj}
              </li>
            ))}
          </ul>
        </motion.div>

        {/* Begin button */}
        <motion.div
          className="flex justify-center"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.85 }}
        >
          <button
            className="btn-primary text-base px-10 py-4"
            onClick={() => setPhase('investigation')}
          >
            Begin Investigation
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M5 12h14M12 5l7 7-7 7"/>
            </svg>
          </button>
        </motion.div>
      </div>
    </div>
  );
}
