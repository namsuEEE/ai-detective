'use client';
import { useEffect } from 'react';
import { useGameStore } from '@/store/gameStore';

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export default function HUD() {
  const { score, timeElapsed, caseData, discoveredEvidence, connectedClues, interrogatedSuspects, tickTime, setPhase } = useGameStore();

  const c = caseData as Record<string, unknown> | null;
  const timeLimit = (c?.timeLimit as number) ?? 1200;
  const timeLeft = Math.max(0, timeLimit - timeElapsed);
  const timePercent = (timeLeft / timeLimit) * 100;
  const isUrgent = timeLeft < 180;

  useEffect(() => {
    const interval = setInterval(tickTime, 1000);
    return () => clearInterval(interval);
  }, [tickTime]);

  // Auto-fail on timeout
  useEffect(() => {
    if (timeLeft === 0) setPhase('decision');
  }, [timeLeft, setPhase]);

  return (
    <div className="flex-shrink-0 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-3">
      <div className="flex items-center gap-6 max-w-7xl mx-auto">

        {/* Case name */}
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-[var(--accent-danger)] animate-pulse" />
          <span className="font-mono text-xs text-[var(--text-muted)] uppercase tracking-wider truncate max-w-[150px]">
            {c?.title as string ?? 'Case Active'}
          </span>
        </div>

        <div className="h-4 w-px bg-[var(--border-subtle)]" />

        {/* Score */}
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] text-[var(--text-muted)] uppercase">Score</span>
          <span className="font-display font-bold text-sm text-[var(--accent-primary)]">
            {score.toLocaleString()}
          </span>
        </div>

        {/* Evidence */}
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] text-[var(--text-muted)] uppercase">Evidence</span>
          <span className="font-display font-bold text-sm text-[var(--text-primary)]">
            {discoveredEvidence.length}/{(c?.evidence as unknown[])?.length ?? 0}
          </span>
        </div>

        {/* Connections */}
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] text-[var(--text-muted)] uppercase">Connections</span>
          <span className="font-display font-bold text-sm text-[var(--text-primary)]">
            {connectedClues.length}
          </span>
        </div>

        {/* Suspects */}
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] text-[var(--text-muted)] uppercase">Interrogated</span>
          <span className="font-display font-bold text-sm text-[var(--text-primary)]">
            {interrogatedSuspects.length}/{(c?.suspects as unknown[])?.length ?? 0}
          </span>
        </div>

        {/* Timer */}
        <div className="ml-auto flex items-center gap-3">
          <div className="flex flex-col items-end gap-1">
            <span
              className={`font-mono font-bold text-sm ${isUrgent ? 'text-[var(--accent-danger)] animate-pulse' : 'text-[var(--text-primary)]'}`}
            >
              {formatTime(timeLeft)}
            </span>
            <div className="w-24 h-1 bg-[var(--bg-elevated)] rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-1000"
                style={{
                  width: `${timePercent}%`,
                  background: isUrgent
                    ? 'var(--accent-danger)'
                    : 'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))',
                }}
              />
            </div>
          </div>

          {/* Accuse button */}
          <button
            className="btn-danger text-xs px-4 py-2"
            onClick={() => setPhase('decision')}
          >
            ⚖️ Accuse
          </button>
        </div>
      </div>
    </div>
  );
}
