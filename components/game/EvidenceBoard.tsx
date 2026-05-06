'use client';
import { useRef, useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';

interface EvidenceItem {
  id: string;
  type: string;
  name: string;
  description: string;
  icon: string;
  clueWeight: number;
  tags: string[];
  detail?: string;
}

interface Connection {
  from: string;
  to: string;
  label: string;
}

interface NodePos {
  x: number;
  y: number;
}

export default function EvidenceBoard() {
  const { caseData, discoveredEvidence, connectedClues, discoverEvidence, connectClues } = useGameStore();
  const c = caseData as Record<string, unknown>;
  const evidence = (c?.evidence ?? []) as EvidenceItem[];
  const canonicalConnections = (c?.clueConnections ?? []) as Connection[];

  const boardRef = useRef<HTMLDivElement>(null);
  const [nodePositions, setNodePositions] = useState<Record<string, NodePos>>({});
  const [dragging, setDragging] = useState<string | null>(null);
  const [linking, setLinking] = useState<string | null>(null);
  const [selectedEvidence, setSelectedEvidence] = useState<EvidenceItem | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const dragOffset = useRef({ x: 0, y: 0 });

  // Initialize positions in a circle layout
  useEffect(() => {
    const initial: Record<string, NodePos> = {};
    const cx = 480, cy = 300, r = 220;
    evidence.forEach((ev, i) => {
      if (!nodePositions[ev.id]) {
        const angle = (i / evidence.length) * Math.PI * 2 - Math.PI / 2;
        initial[ev.id] = { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
      }
    });
    setNodePositions(p => ({ ...initial, ...p }));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [evidence.length]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!boardRef.current) return;
    const rect = boardRef.current.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    setMousePos({ x: mx, y: my });

    if (dragging) {
      setNodePositions(p => ({
        ...p,
        [dragging]: { x: mx - dragOffset.current.x, y: my - dragOffset.current.y },
      }));
    }
  }, [dragging]);

  const handleNodeMouseDown = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (linking) return;
    const pos = nodePositions[id];
    if (!pos) return;
    const rect = boardRef.current?.getBoundingClientRect();
    if (!rect) return;
    dragOffset.current = {
      x: e.clientX - rect.left - pos.x,
      y: e.clientY - rect.top - pos.y,
    };
    setDragging(id);
  };

  const handleNodeClick = (e: React.MouseEvent, ev: EvidenceItem) => {
    e.stopPropagation();
    discoverEvidence(ev.id);

    if (linking === ev.id) {
      setLinking(null);
      return;
    }
    if (linking) {
      connectClues(linking, ev.id);
      setLinking(null);
      return;
    }
    setSelectedEvidence(ev.id === selectedEvidence?.id ? null : ev);
  };

  const handleMouseUp = () => setDragging(null);

  const getConnectColor = (from: string, to: string) => {
    const isCanonical = canonicalConnections.some(
      c => (c.from === from && c.to === to) || (c.from === to && c.to === from)
    );
    return isCanonical ? 'rgba(94,234,212,0.6)' : 'rgba(124,106,247,0.4)';
  };

  return (
    <div className="flex h-full overflow-hidden">
      {/* Board */}
      <div
        ref={boardRef}
        className="flex-1 relative overflow-hidden select-none"
        style={{ background: 'radial-gradient(ellipse at center, rgba(124,106,247,0.03) 0%, transparent 70%)' }}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onClick={() => { setLinking(null); setSelectedEvidence(null); }}
      >
        {/* Grid background */}
        <div className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'linear-gradient(rgba(124,106,247,1) 1px, transparent 1px), linear-gradient(90deg, rgba(124,106,247,1) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />

        {/* SVG connection lines */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          <defs>
            <marker id="arrowhead" markerWidth="8" markerHeight="6" refX="6" refY="3" orient="auto">
              <polygon points="0 0, 8 3, 0 6" fill="rgba(94,234,212,0.6)" />
            </marker>
          </defs>

          {/* Existing connections */}
          {connectedClues.map(([from, to], i) => {
            const a = nodePositions[from];
            const b = nodePositions[to];
            if (!a || !b) return null;
            const canonical = canonicalConnections.find(
              c => (c.from === from && c.to === to) || (c.from === to && c.to === from)
            );
            return (
              <g key={i}>
                <line
                  x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                  stroke={getConnectColor(from, to)}
                  strokeWidth="1.5"
                  strokeDasharray={canonical ? '0' : '6,4'}
                />
                {canonical && (
                  <text
                    x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 - 8}
                    fill="rgba(94,234,212,0.7)" fontSize="10"
                    textAnchor="middle" fontFamily="JetBrains Mono, monospace"
                  >
                    {canonical.label}
                  </text>
                )}
              </g>
            );
          })}

          {/* Live linking line */}
          {linking && nodePositions[linking] && (
            <line
              x1={nodePositions[linking].x}
              y1={nodePositions[linking].y}
              x2={mousePos.x}
              y2={mousePos.y}
              stroke="rgba(124,106,247,0.5)"
              strokeWidth="1.5"
              strokeDasharray="6,4"
            />
          )}
        </svg>

        {/* Evidence nodes */}
        {evidence.map((ev) => {
          const pos = nodePositions[ev.id];
          if (!pos) return null;
          const discovered = discoveredEvidence.includes(ev.id);
          const isLinking = linking === ev.id;
          const isSelected = selectedEvidence?.id === ev.id;

          return (
            <div
              key={ev.id}
              className="absolute flex flex-col items-center gap-1.5"
              style={{
                left: pos.x,
                top: pos.y,
                transform: 'translate(-50%, -50%)',
                cursor: dragging === ev.id ? 'grabbing' : 'grab',
                zIndex: isSelected ? 10 : 1,
              }}
              onMouseDown={(e) => handleNodeMouseDown(e, ev.id)}
              onClick={(e) => handleNodeClick(e, ev)}
            >
              <motion.div
                className="w-14 h-14 rounded-full flex items-center justify-center text-2xl border-2 transition-all"
                style={{
                  background: discovered ? 'rgba(124,106,247,0.15)' : 'rgba(13,13,18,0.9)',
                  borderColor: isLinking
                    ? '#5eead4'
                    : isSelected
                    ? 'var(--accent-primary)'
                    : discovered
                    ? 'rgba(124,106,247,0.4)'
                    : 'rgba(255,255,255,0.08)',
                  boxShadow: (isSelected || isLinking) ? '0 0 20px rgba(124,106,247,0.4)' : 'none',
                }}
                whileHover={{ scale: 1.1 }}
                animate={{ scale: discovered ? 1 : 0.9 }}
              >
                {discovered ? ev.icon : '?'}
              </motion.div>
              <span className="font-mono text-[10px] text-[var(--text-muted)] text-center max-w-[80px] leading-tight">
                {discovered ? ev.name : '???'}
              </span>
            </div>
          );
        })}

        {/* Hint text */}
        {evidence.length > 0 && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 font-mono text-[10px] text-[var(--text-muted)] text-center">
            Click node to inspect · Hold Link mode to connect clues · Drag to reposition
          </div>
        )}
      </div>

      {/* Sidebar */}
      <div className="w-80 border-l border-[var(--border-subtle)] flex flex-col overflow-hidden bg-[var(--bg-surface)]">
        <div className="p-4 border-b border-[var(--border-subtle)]">
          <p className="font-mono text-[10px] text-[var(--text-muted)] uppercase tracking-widest mb-1">Evidence Locker</p>
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-sm text-[var(--text-primary)]">
              {discoveredEvidence.length}/{evidence.length} Items
            </h3>
            <button
              className={`font-mono text-[10px] px-3 py-1.5 rounded-lg border transition-all ${
                linking
                  ? 'text-[var(--accent-secondary)] border-[rgba(94,234,212,0.4)] bg-[rgba(94,234,212,0.08)]'
                  : 'text-[var(--text-muted)] border-[var(--border-subtle)] hover:border-[var(--border-accent)]'
              }`}
              onClick={() => setLinking(linking ? null : (selectedEvidence?.id ?? null))}
            >
              {linking ? '● Linking...' : '⟡ Link Mode'}
            </button>
          </div>
        </div>

        {/* Evidence list */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2">
          {evidence.map((ev) => {
            const discovered = discoveredEvidence.includes(ev.id);
            return (
              <button
                key={ev.id}
                className={`evidence-card text-left w-full ${discovered ? 'discovered' : 'opacity-50'}`}
                onClick={() => { discoverEvidence(ev.id); setSelectedEvidence(ev); }}
              >
                <div className="flex items-start gap-3">
                  <span className="text-xl flex-shrink-0">{discovered ? ev.icon : '?'}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-[var(--text-primary)] mb-0.5">
                      {discovered ? ev.name : 'Unknown Evidence'}
                    </p>
                    {discovered && (
                      <p className="text-[11px] text-[var(--text-muted)] line-clamp-2">{ev.description}</p>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected evidence detail */}
        <AnimatePresence>
          {selectedEvidence && discoveredEvidence.includes(selectedEvidence.id) && (
            <motion.div
              className="border-t border-[var(--border-subtle)] p-4 bg-[rgba(124,106,247,0.04)]"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">{selectedEvidence.icon}</span>
                <span className="font-semibold text-sm text-[var(--text-primary)]">{selectedEvidence.name}</span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed mb-2">{selectedEvidence.description}</p>
              {selectedEvidence.detail && (
                <div className="bg-[var(--bg-elevated)] border border-[var(--border-accent)] rounded-lg p-3 mt-2">
                  <p className="font-mono text-[10px] text-[var(--accent-primary)] uppercase tracking-wider mb-1">Detective Note</p>
                  <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">{selectedEvidence.detail}</p>
                </div>
              )}
              <div className="flex flex-wrap gap-1.5 mt-2">
                {selectedEvidence.tags.map(t => (
                  <span key={t} className="font-mono text-[9px] text-[var(--text-muted)] border border-[var(--border-subtle)] px-2 py-0.5 rounded">
                    #{t}
                  </span>
                ))}
              </div>
              <button
                className="mt-3 w-full font-mono text-[10px] text-[var(--accent-secondary)] border border-[rgba(94,234,212,0.25)] px-3 py-2 rounded-lg hover:bg-[rgba(94,234,212,0.06)] transition-colors"
                onClick={() => setLinking(selectedEvidence.id)}
              >
                ⟡ Connect This Clue
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
