'use client';
import { motion } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { SaveEngine } from '@/engine/SaveEngine';
import case001 from '@/data/cases/case-001.json';
import case002 from '@/data/cases/case-002.json';
import case003 from '@/data/cases/case-003.json';

const ALL_CASES = [case001, case002, case003] as Record<string, unknown>[];

const DIFFICULTY_COLORS: Record<string, string> = {
  easy: '#34d399',
  medium: '#fbbf24',
  hard: '#f87171',
};

export default function CaseSelect() {
  const { startCase, loadProgress } = useGameStore();

  const handleStart = (caseData: Record<string, unknown>) => {
    startCase(caseData);
    const hasSave = SaveEngine.hasSave(caseData.id as string);
    if (hasSave) {
      loadProgress(caseData.id as string);
    }
  };

  return (
    <div className="min-h-full flex flex-col items-center justify-center py-16 px-8">
      {/* Header */}
      <motion.div
        className="text-center mb-12"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <p className="font-mono text-xs text-[var(--accent-secondary)] tracking-[0.3em] uppercase mb-3">
          Detective Division — Active Files
        </p>
        <h2 className="font-display text-4xl font-bold text-[var(--text-primary)] mb-2">
          Select Investigation
        </h2>
        <p className="text-[var(--text-muted)] text-sm">
          Choose a case to begin. Your progress is automatically saved.
        </p>
      </motion.div>

      {/* Case cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 w-full max-w-4xl">
        {ALL_CASES.map((c, i) => {
          const diff = c.difficulty as string;
          const color = DIFFICULTY_COLORS[diff];
          const hasSave = SaveEngine.hasSave(c.id as string);

          return (
            <motion.div
              key={c.id as string}
              className="bento-card flex flex-col overflow-hidden"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.1, duration: 0.5 }}
              whileHover={{ y: -4, boxShadow: '0 20px 60px rgba(0,0,0,0.6)' }}
            >
              {/* Case header band */}
              <div
                className="h-1.5 w-full"
                style={{ background: `linear-gradient(90deg, ${color}, transparent)` }}
              />

              <div className="p-6 flex flex-col gap-4 flex-1">
                {/* Tags + difficulty */}
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`badge badge-${diff}`}>{diff}</span>
                  {(c.tags as string[]).map(t => (
                    <span key={t} className="font-mono text-[10px] text-[var(--text-muted)] border border-[var(--border-subtle)] px-2 py-0.5 rounded">
                      {t}
                    </span>
                  ))}
                </div>

                {/* Title */}
                <div>
                  <h3 className="font-display text-xl font-bold text-[var(--text-primary)] mb-1">
                    {c.title as string}
                  </h3>
                  <p className="text-sm text-[var(--text-muted)] italic leading-relaxed">
                    {c.subtitle as string}
                  </p>
                </div>

                {/* Synopsis */}
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed line-clamp-3 flex-1">
                  {c.synopsis as string}
                </p>

                {/* Meta info */}
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: 'Suspects', value: (c.suspects as unknown[]).length },
                    { label: 'Evidence', value: (c.evidence as unknown[]).length },
                    { label: 'Est. Time', value: c.estimatedTime as string },
                    { label: 'Max Score', value: c.maxScore as number },
                  ].map((m) => (
                    <div key={m.label} className="bg-[var(--bg-elevated)] rounded-lg p-2 border border-[var(--border-subtle)]">
                      <p className="font-mono text-[9px] text-[var(--text-muted)] uppercase tracking-wider">{m.label}</p>
                      <p className="font-display text-sm font-bold text-[var(--text-primary)]">{m.value}</p>
                    </div>
                  ))}
                </div>

                {/* CTA */}
                <button
                  className="btn-primary w-full justify-center mt-1"
                  onClick={() => handleStart(c)}
                >
                  {hasSave ? '▶ Resume Case' : '▶ Begin Investigation'}
                </button>

                {hasSave && (
                  <p className="text-center font-mono text-[10px] text-[var(--accent-secondary)]">
                    ● Saved progress found
                  </p>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
