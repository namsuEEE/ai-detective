'use client';
import { motion } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { usePlayerStore } from '@/store/playerStore';

const GRADE_COLORS: Record<string, string> = {
  S: '#34d399', B: '#60a5fa', C: '#fbbf24', F: '#f87171',
};
const GRADE_LABELS: Record<string, string> = {
  S: 'Outstanding', B: 'Good Work', C: 'Incomplete', F: 'Case Failed',
};

export default function CaseOutcome() {
  const { outcome, score, timeElapsed, connectedClues, discoveredEvidence, caseData, closeModal, resetGame, setPhase } = useGameStore();
  const { refreshStats } = usePlayerStore();

  if (!outcome) return null;

  const grade = outcome.grade;
  const finalScore = score + outcome.scoreBonus;
  const gradeColor = GRADE_COLORS[grade] ?? '#8b8ba3';
  const c = caseData as Record<string, unknown>;

  const formatTime = (s: number) => `${Math.floor(s / 60)}m ${s % 60}s`;

  const handlePlayAgain = () => {
    resetGame();
    setPhase('case_select');
    refreshStats();
  };

  const handleExit = () => {
    resetGame();
    closeModal();
    refreshStats();
  };

  return (
    <div className="min-h-full flex flex-col items-center justify-center py-16 px-8">
      <div className="max-w-lg w-full flex flex-col items-center gap-8 text-center">

        {/* Grade ring */}
        <motion.div className="relative"
          initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }}
          transition={{ duration: 0.8, ease: [0.34, 1.56, 0.64, 1] }}>
          <svg width="140" height="140" viewBox="0 0 140 140">
            <circle cx="70" cy="70" r="62" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="6" />
            <motion.circle cx="70" cy="70" r="62" fill="none" stroke={gradeColor}
              strokeWidth="6" strokeLinecap="round" strokeDasharray="389.6"
              initial={{ strokeDashoffset: 389.6 }} animate={{ strokeDashoffset: grade === 'S' ? 0 : grade === 'B' ? 97.4 : grade === 'C' ? 194.8 : 350 }}
              transition={{ duration: 1.2, delay: 0.5, ease: [0.4, 0, 0.2, 1] }}
              transform="rotate(-90 70 70)" />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display text-5xl font-bold" style={{ color: gradeColor }}>{grade}</span>
            <span className="font-mono text-xs text-[var(--text-muted)] uppercase tracking-wider">{GRADE_LABELS[grade]}</span>
          </div>
        </motion.div>

        {/* Title */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <h2 className="font-display text-4xl font-bold text-[var(--text-primary)] mb-2">{outcome.title}</h2>
          <p className="text-[var(--text-secondary)] leading-relaxed">{outcome.description}</p>
        </motion.div>

        {/* Stats grid */}
        <motion.div className="grid grid-cols-3 gap-4 w-full"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
          {[
            { label: 'Final Score', value: finalScore.toLocaleString(), color: 'var(--accent-primary)' },
            { label: 'Time Taken', value: formatTime(timeElapsed), color: 'var(--accent-secondary)' },
            { label: 'Clues Found', value: `${discoveredEvidence.length}/${(c?.evidence as unknown[] ?? []).length}`, color: 'var(--accent-warning)' },
            { label: 'Connections', value: `${connectedClues.length}`, color: '#c084fc' },
            { label: 'Score Bonus', value: `+${outcome.scoreBonus}`, color: gradeColor },
            { label: 'Case', value: c?.id as string, color: 'var(--text-muted)' },
          ].map((s) => (
            <div key={s.label} className="bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-xl p-4">
              <p className="font-mono text-[9px] text-[var(--text-muted)] uppercase tracking-wider mb-1">{s.label}</p>
              <p className="font-display font-bold text-lg" style={{ color: s.color }}>{s.value}</p>
            </div>
          ))}
        </motion.div>

        {/* Actions */}
        <motion.div className="flex gap-4" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}>
          <button className="btn-ghost" onClick={handlePlayAgain}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
            </svg>
            Try Another Case
          </button>
          <button className="btn-primary" onClick={handleExit}>
            Return to HQ
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
            </svg>
          </button>
        </motion.div>
      </div>
    </div>
  );
}
