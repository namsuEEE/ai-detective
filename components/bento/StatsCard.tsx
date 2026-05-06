'use client';
import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { usePlayerStore } from '@/store/playerStore';

function formatTime(seconds: number | null) {
  if (seconds === null) return '—';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function AnimatedCount({ value }: { value: number }) {
  return (
    <motion.span
      key={value}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
      className="font-display text-3xl font-bold text-[var(--text-primary)]"
    >
      {value}
    </motion.span>
  );
}

export default function StatsCard() {
  const { stats, loadStats } = usePlayerStore();

  useEffect(() => { loadStats(); }, [loadStats]);

  const accuracy = stats.averageAccuracy;
  const arcLength = (accuracy / 100) * 251.2; // circumference of r=40

  return (
    <motion.div
      className="bento-card bento-stats"
      style={{ minHeight: 240 }}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.25, ease: [0.4, 0, 0.2, 1] }}
    >
      <div className="p-7 h-full flex flex-col gap-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <p className="font-mono text-[10px] text-[var(--text-muted)] uppercase tracking-widest mb-1">
              Your Record
            </p>
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">Analytics</h2>
          </div>
          <div className="w-8 h-8 rounded-full bg-[rgba(94,234,212,0.08)] border border-[rgba(94,234,212,0.2)] flex items-center justify-center">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent-secondary)" strokeWidth="2">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
            </svg>
          </div>
        </div>

        {/* Accuracy ring */}
        <div className="flex items-center gap-5">
          <div className="relative flex-shrink-0">
            <svg width="88" height="88" viewBox="0 0 88 88">
              <circle cx="44" cy="44" r="40" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="6" />
              <motion.circle
                cx="44" cy="44" r="40"
                fill="none"
                stroke="url(#accGrad)"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray="251.2"
                initial={{ strokeDashoffset: 251.2 }}
                animate={{ strokeDashoffset: 251.2 - arcLength }}
                transition={{ duration: 1.2, delay: 0.5, ease: [0.4, 0, 0.2, 1] }}
                transform="rotate(-90 44 44)"
              />
              <defs>
                <linearGradient id="accGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#7c6af7" />
                  <stop offset="100%" stopColor="#5eead4" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-xl font-bold text-[var(--text-primary)]">{accuracy}%</span>
              <span className="font-mono text-[9px] text-[var(--text-muted)] uppercase">Accuracy</span>
            </div>
          </div>

          <div className="flex flex-col gap-3 flex-1">
            <div className="flex justify-between items-center">
              <span className="text-xs text-[var(--text-muted)]">Cases Played</span>
              <AnimatedCount value={stats.totalCasesPlayed} />
            </div>
            <div className="progress-bar">
              <motion.div
                className="progress-fill"
                initial={{ width: 0 }}
                animate={{ width: `${stats.totalCasesPlayed > 0 ? 100 : 0}%` }}
                transition={{ duration: 1, delay: 0.6 }}
              />
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs text-[var(--text-muted)]">Solved</span>
              <AnimatedCount value={stats.totalCasesSolved} />
            </div>
          </div>
        </div>

        {/* Bottom stats */}
        <div className="grid grid-cols-2 gap-3 mt-auto">
          <div className="bg-[var(--bg-elevated)] rounded-xl p-3 border border-[var(--border-subtle)]">
            <p className="font-mono text-[9px] text-[var(--text-muted)] uppercase tracking-wider mb-1">Total Score</p>
            <p className="font-display text-lg font-bold text-gradient">{stats.totalScore.toLocaleString()}</p>
          </div>
          <div className="bg-[var(--bg-elevated)] rounded-xl p-3 border border-[var(--border-subtle)]">
            <p className="font-mono text-[9px] text-[var(--text-muted)] uppercase tracking-wider mb-1">Best Time</p>
            <p className="font-display text-lg font-bold text-[var(--accent-secondary)]">
              {formatTime(stats.fastestSolve)}
            </p>
          </div>
        </div>

        {stats.totalCasesPlayed === 0 && (
          <p className="text-center font-mono text-xs text-[var(--text-muted)] mt-1">
            No cases solved yet. Begin your first investigation.
          </p>
        )}
      </div>
    </motion.div>
  );
}
