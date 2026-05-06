'use client';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import HUD from './HUD';
import CaseIntro from './CaseIntro';
import CaseSelect from './CaseSelect';
import Investigation from './Investigation';
import DecisionPanel from './DecisionPanel';
import CaseOutcome from './CaseOutcome';

export default function GameModal() {
  const { isModalOpen, closeModal, phase } = useGameStore();

  return (
    <AnimatePresence>
      {isModalOpen && (
        <motion.div
          className="game-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
        >
          {/* Animated wipe-in overlay */}
          <motion.div
            className="absolute inset-0 bg-[var(--bg-base)] z-10 pointer-events-none"
            initial={{ scaleX: 1 }}
            animate={{ scaleX: 0 }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1], delay: 0.1 }}
            style={{ transformOrigin: 'left' }}
          />

          <div className="game-modal-inner relative z-20">
            {/* Close button */}
            {phase !== 'outcome' && (
              <div className="absolute top-5 right-6 z-30">
                <motion.button
                  className="btn-ghost text-xs px-3 py-2 flex items-center gap-2"
                  onClick={closeModal}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.7 }}
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                  Exit Case
                </motion.button>
              </div>
            )}

            {/* HUD (shown during investigation) */}
            {(phase === 'investigation' || phase === 'decision') && <HUD />}

            {/* Phase content */}
            <AnimatePresence mode="wait">
              {phase === 'case_select' && (
                <motion.div key="select" className="flex-1 overflow-auto"
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.4 }}>
                  <CaseSelect />
                </motion.div>
              )}
              {phase === 'briefing' && (
                <motion.div key="briefing" className="flex-1 overflow-auto"
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.4 }}>
                  <CaseIntro />
                </motion.div>
              )}
              {phase === 'investigation' && (
                <motion.div key="investigation" className="flex-1 overflow-hidden flex flex-col"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
                  <Investigation />
                </motion.div>
              )}
              {phase === 'decision' && (
                <motion.div key="decision" className="flex-1 overflow-auto"
                  initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
                  <DecisionPanel />
                </motion.div>
              )}
              {phase === 'outcome' && (
                <motion.div key="outcome" className="flex-1 overflow-auto"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
                  <CaseOutcome />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
