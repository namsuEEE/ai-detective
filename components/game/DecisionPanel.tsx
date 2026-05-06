'use client';
import { motion } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';

interface Suspect { id: string; name: string; role: string; avatar: string; color: string; }
interface Ending { title: string; grade: string; description: string; scoreBonus: number; }
interface Solution { culprit: string; }

export default function DecisionPanel() {
  const { caseData, accusedSuspect, accuse, setOutcome, score } = useGameStore();
  const c = caseData as Record<string, unknown>;
  const suspects = (c?.suspects ?? []) as Suspect[];
  const solution = c?.solution as Solution;
  const endings = c?.endings as Record<string, Ending>;

  const handleAccuse = (suspectId: string) => {
    accuse(suspectId);
    const isCorrect = suspectId === solution.culprit;
    if (isCorrect) {
      setOutcome({ ...endings.correct, scoreBonus: endings.correct.scoreBonus });
    } else {
      setOutcome({ ...endings.wrong, scoreBonus: 0 });
    }
  };

  return (
    <div className="min-h-full flex flex-col items-center justify-center py-16 px-8">
      <div className="max-w-2xl w-full flex flex-col gap-8">
        <motion.div className="text-center" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[rgba(248,113,113,0.1)] border border-[rgba(248,113,113,0.3)] text-3xl mb-4">⚖️</div>
          <h2 className="font-display text-4xl font-bold text-[var(--text-primary)] mb-2">Make Your Accusation</h2>
          <p className="text-[var(--text-muted)] text-sm">This decision is final. Choose carefully. Evidence does not lie — but people do.</p>
        </motion.div>

        <motion.div className="bg-[rgba(248,113,113,0.05)] border border-[rgba(248,113,113,0.2)] rounded-xl p-4 text-center"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
          <p className="font-mono text-xs text-[var(--accent-danger)] uppercase tracking-wider">
            ⚠ Warning — Once you accuse, the case is locked. Make sure you have enough evidence.
          </p>
        </motion.div>

        <div className="flex flex-col gap-3">
          {suspects.map((s, i) => (
            <motion.button
              key={s.id}
              className="flex items-center gap-4 p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-left w-full group"
              initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + i * 0.1 }}
              whileHover={{ borderColor: s.color, backgroundColor: `${s.color}08`, x: 4 }}
              onClick={() => handleAccuse(s.id)}
            >
              <div className="w-14 h-14 rounded-xl flex items-center justify-center font-display font-bold text-xl flex-shrink-0"
                style={{ background: `${s.color}15`, color: s.color, border: `1px solid ${s.color}30` }}>
                {s.avatar}
              </div>
              <div className="flex-1">
                <p className="font-display font-bold text-base text-[var(--text-primary)] mb-0.5">{s.name}</p>
                <p className="text-sm text-[var(--text-muted)]">{s.role}</p>
              </div>
              <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="font-mono text-xs text-[var(--accent-danger)]">Accuse</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent-danger)" strokeWidth="2.5">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
              </div>
            </motion.button>
          ))}
        </div>

        <motion.div className="text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}>
          <p className="font-mono text-xs text-[var(--text-muted)]">Current score: <span className="text-[var(--accent-primary)] font-bold">{score.toLocaleString()} pts</span></p>
        </motion.div>
      </div>
    </div>
  );
}
