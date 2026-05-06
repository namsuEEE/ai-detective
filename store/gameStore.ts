import { create } from 'zustand';
import { SaveEngine } from '@/engine/SaveEngine';

export type GamePhase =
  | 'idle'
  | 'case_select'
  | 'briefing'
  | 'investigation'
  | 'decision'
  | 'outcome';

export interface ChatMessage {
  role: 'player' | 'suspect';
  content: string;
  timestamp: number;
}

interface GameState {
  phase: GamePhase;
  activeCaseId: string | null;
  caseData: Record<string, unknown> | null;
  discoveredEvidence: string[];
  connectedClues: [string, string][];
  interrogatedSuspects: string[];
  chatHistories: Record<string, ChatMessage[]>;
  selectedSuspect: string | null;
  accusedSuspect: string | null;
  score: number;
  startTime: number | null;
  timeElapsed: number;
  outcome: { grade: string; title: string; description: string; scoreBonus: number } | null;
  isModalOpen: boolean;

  // Actions
  openModal: () => void;
  closeModal: () => void;
  setPhase: (phase: GamePhase) => void;
  startCase: (caseData: Record<string, unknown>) => void;
  discoverEvidence: (evidenceId: string) => void;
  connectClues: (fromId: string, toId: string) => void;
  setSelectedSuspect: (id: string | null) => void;
  addChatMessage: (suspectId: string, msg: ChatMessage) => void;
  markSuspectInterrogated: (suspectId: string) => void;
  accuse: (suspectId: string) => void;
  addScore: (pts: number) => void;
  tickTime: () => void;
  setOutcome: (outcome: GameState['outcome']) => void;
  saveProgress: () => void;
  loadProgress: (caseId: string) => boolean;
  resetGame: () => void;
}

const initialState = {
  phase: 'idle' as GamePhase,
  activeCaseId: null,
  caseData: null,
  discoveredEvidence: [],
  connectedClues: [],
  interrogatedSuspects: [],
  chatHistories: {},
  selectedSuspect: null,
  accusedSuspect: null,
  score: 0,
  startTime: null,
  timeElapsed: 0,
  outcome: null,
  isModalOpen: false,
};

export const useGameStore = create<GameState>((set, get) => ({
  ...initialState,

  openModal: () => set({ isModalOpen: true, phase: 'case_select' }),
  closeModal: () => set({ isModalOpen: false, phase: 'idle' }),

  setPhase: (phase) => set({ phase }),

  startCase: (caseData) => {
    const id = caseData.id as string;
    set({
      activeCaseId: id,
      caseData,
      phase: 'briefing',
      discoveredEvidence: [],
      connectedClues: [],
      interrogatedSuspects: [],
      chatHistories: {},
      selectedSuspect: null,
      accusedSuspect: null,
      score: 500,
      startTime: Date.now(),
      timeElapsed: 0,
      outcome: null,
    });
  },

  discoverEvidence: (id) => {
    const { discoveredEvidence } = get();
    if (!discoveredEvidence.includes(id)) {
      set({ discoveredEvidence: [...discoveredEvidence, id] });
      get().addScore(50);
      get().saveProgress();
    }
  },

  connectClues: (fromId, toId) => {
    const { connectedClues } = get();
    const exists = connectedClues.some(
      ([a, b]) => (a === fromId && b === toId) || (a === toId && b === fromId)
    );
    if (!exists) {
      set({ connectedClues: [...connectedClues, [fromId, toId]] });
      get().addScore(75);
      get().saveProgress();
    }
  },

  setSelectedSuspect: (id) => set({ selectedSuspect: id }),

  addChatMessage: (suspectId, msg) => {
    const { chatHistories } = get();
    const existing = chatHistories[suspectId] ?? [];
    set({
      chatHistories: {
        ...chatHistories,
        [suspectId]: [...existing, msg],
      },
    });
    get().saveProgress();
  },

  markSuspectInterrogated: (id) => {
    const { interrogatedSuspects } = get();
    if (!interrogatedSuspects.includes(id)) {
      set({ interrogatedSuspects: [...interrogatedSuspects, id] });
      get().addScore(30);
    }
  },

  accuse: (id) => {
    set({ accusedSuspect: id, phase: 'decision' });
  },

  addScore: (pts) => {
    set((s) => ({ score: Math.max(0, s.score + pts) }));
  },

  tickTime: () => {
    const { startTime } = get();
    if (startTime) {
      set({ timeElapsed: Math.floor((Date.now() - startTime) / 1000) });
    }
  },

  setOutcome: (outcome) => {
    set({ outcome, phase: 'outcome' });
    const { score, activeCaseId, caseData, timeElapsed } = get();
    if (outcome && activeCaseId && caseData) {
      SaveEngine.recordCaseResult({
        caseId: activeCaseId,
        caseTitle: caseData.title as string,
        grade: outcome.grade,
        score: score + outcome.scoreBonus,
        timeElapsed,
        solvedAt: Date.now(),
        correct: outcome.grade === 'S',
      });
    }
  },

  saveProgress: () => {
    const s = get();
    if (!s.activeCaseId || !s.caseData) return;
    SaveEngine.saveGame({
      id: `save_${s.activeCaseId}`,
      caseId: s.activeCaseId,
      caseTitle: s.caseData.title as string,
      timestamp: Date.now(),
      phase: s.phase,
      score: s.score,
      timeElapsed: s.timeElapsed,
      discoveredEvidence: s.discoveredEvidence,
      connectedClues: s.connectedClues,
      chatHistories: s.chatHistories,
      interrogatedSuspects: s.interrogatedSuspects,
    });
  },

  loadProgress: (caseId) => {
    const save = SaveEngine.getSaveForCase(caseId);
    if (!save) return false;
    set({
      discoveredEvidence: save.discoveredEvidence,
      connectedClues: save.connectedClues,
      chatHistories: save.chatHistories,
      interrogatedSuspects: save.interrogatedSuspects,
      score: save.score,
      timeElapsed: save.timeElapsed,
      phase: 'investigation',
    });
    return true;
  },

  resetGame: () => set(initialState),
}));
