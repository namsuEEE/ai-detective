'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import EvidenceBoard from './EvidenceBoard';
import ChatInterface from './ChatInterface';
import DocumentViewer from './DocumentViewer';

type Tab = 'evidence' | 'suspects' | 'documents';

export default function Investigation() {
  const [activeTab, setActiveTab] = useState<Tab>('evidence');
  const { caseData } = useGameStore();
  const c = caseData as Record<string, unknown>;

  const TABS: { id: Tab; label: string; icon: string }[] = [
    { id: 'evidence', label: 'Evidence Board', icon: '🔍' },
    { id: 'suspects', label: 'Interrogation', icon: '💬' },
    { id: 'documents', label: 'Documents', icon: '📄' },
  ];

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      {/* Tab bar */}
      <div className="flex items-center gap-1 px-6 pt-4 pb-0 border-b border-[var(--border-subtle)]">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`relative flex items-center gap-2 px-5 py-3 font-mono text-xs font-medium uppercase tracking-wider transition-colors rounded-t-lg ${
              activeTab === tab.id
                ? 'text-[var(--text-primary)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
            }`}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
            {activeTab === tab.id && (
              <motion.div
                layoutId="tab-indicator"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--accent-primary)]"
              />
            )}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          {activeTab === 'evidence' && (
            <motion.div
              key="evidence"
              className="h-full"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.25 }}
            >
              <EvidenceBoard />
            </motion.div>
          )}
          {activeTab === 'suspects' && (
            <motion.div
              key="suspects"
              className="h-full"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.25 }}
            >
              <ChatInterface />
            </motion.div>
          )}
          {activeTab === 'documents' && (
            <motion.div
              key="documents"
              className="h-full"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.25 }}
            >
              <DocumentViewer />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
