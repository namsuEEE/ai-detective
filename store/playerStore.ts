import { create } from 'zustand';
import { SaveEngine, PlayerStats, CaseResult } from '@/engine/SaveEngine';

interface PlayerStore {
  stats: PlayerStats;
  loadStats: () => void;
  refreshStats: () => void;
}

export const usePlayerStore = create<PlayerStore>((set) => ({
  stats: {
    totalCasesPlayed: 0,
    totalCasesSolved: 0,
    totalScore: 0,
    averageAccuracy: 0,
    fastestSolve: null,
    caseHistory: [],
  },

  loadStats: () => {
    const stats = SaveEngine.loadStats();
    set({ stats });
  },

  refreshStats: () => {
    const stats = SaveEngine.loadStats();
    set({ stats });
  },
}));
