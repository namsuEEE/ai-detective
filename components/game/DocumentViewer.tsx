'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';

interface Document {
  id: string;
  title: string;
  classification: string;
  content: string;
  author: string;
  date: string;
}

const CLASSIFICATION_COLORS: Record<string, string> = {
  'TOP SECRET': '#f87171',
  'CONFIDENTIAL': '#fbbf24',
  'LAW ENFORCEMENT SENSITIVE': '#c084fc',
};

export default function DocumentViewer() {
  const { caseData, addScore } = useGameStore();
  const c = caseData as Record<string, unknown>;
  const docs = (c?.documents ?? []) as Document[];
  const [selected, setSelected] = useState<Document | null>(null);
  const [read, setRead] = useState<Set<string>>(new Set());

  const handleSelect = (doc: Document) => {
    setSelected(doc);
    if (!read.has(doc.id)) {
      setRead(prev => new Set([...prev, doc.id]));
      addScore(40);
    }
  };

  return (
    <div className="flex h-full overflow-hidden">
      <div className="w-72 border-r border-[var(--border-subtle)] flex flex-col bg-[var(--bg-surface)]">
        <div className="p-4 border-b border-[var(--border-subtle)]">
          <p className="font-mono text-[10px] text-[var(--text-muted)] uppercase tracking-widest mb-1">Case Files</p>
          <h3 className="font-display font-bold text-sm text-[var(--text-primary)]">{read.size}/{docs.length} Read</h3>
        </div>
        <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2">
          {docs.map((doc, i) => {
            const color = CLASSIFICATION_COLORS[doc.classification] ?? '#8b8ba3';
            return (
              <motion.button
                key={doc.id}
                className={`p-4 rounded-xl border text-left w-full transition-all ${selected?.id === doc.id ? 'border-[var(--border-accent)] bg-[rgba(124,106,247,0.08)]' : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]'}`}
                onClick={() => handleSelect(doc)}
                initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }} whileHover={{ x: 2 }}
              >
                <span className="font-mono text-[9px] font-bold tracking-widest uppercase px-2 py-0.5 rounded mb-2 inline-block"
                  style={{ color, background: `${color}15`, border: `1px solid ${color}30` }}>
                  {doc.classification}
                </span>
                <p className="text-xs font-semibold text-[var(--text-primary)] leading-snug mb-1">{doc.title}</p>
                <p className="font-mono text-[10px] text-[var(--text-muted)]">{doc.date}</p>
              </motion.button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-8">
        <AnimatePresence mode="wait">
          {!selected ? (
            <motion.div key="empty" className="h-full flex flex-col items-center justify-center gap-4 text-center"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="w-20 h-20 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-center text-4xl">📁</div>
              <p className="text-sm text-[var(--text-secondary)]">Select a document to read</p>
            </motion.div>
          ) : (
            <motion.div key={selected.id} className="max-w-2xl mx-auto"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
              <div className="border border-[var(--border-default)] rounded-2xl overflow-hidden bg-[var(--bg-elevated)]">
                <div className="px-6 py-3 border-b flex items-center justify-center"
                  style={{ background: `${CLASSIFICATION_COLORS[selected.classification] ?? '#8b8ba3'}10`, borderColor: `${CLASSIFICATION_COLORS[selected.classification] ?? '#8b8ba3'}30` }}>
                  <span className="font-mono text-xs font-bold tracking-[0.3em] uppercase"
                    style={{ color: CLASSIFICATION_COLORS[selected.classification] ?? '#8b8ba3' }}>
                    ⚠ {selected.classification} ⚠
                  </span>
                </div>
                <div className="px-8 pt-8 pb-4">
                  <h2 className="font-display text-2xl font-bold text-[var(--text-primary)] mb-4">{selected.title}</h2>
                  <div className="flex items-center gap-6 text-xs font-mono text-[var(--text-muted)]">
                    <span>Author: {selected.author}</span>
                    <span>Date: {selected.date}</span>
                  </div>
                  <div className="h-px bg-[var(--border-subtle)] my-6" />
                  <p className="text-sm text-[var(--text-secondary)] leading-[2.2]" style={{ fontFamily: 'Georgia, serif' }}>
                    {selected.content}
                  </p>
                  <div className="mt-8 p-4 rounded-xl border border-[rgba(251,191,36,0.2)] bg-[rgba(251,191,36,0.04)]">
                    <p className="font-mono text-[10px] text-[var(--accent-warning)] uppercase tracking-wider mb-1">✏ Detective Note</p>
                    <p className="text-xs text-[var(--text-muted)] leading-relaxed">Cross-reference this document with suspect testimonies and physical evidence.</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
