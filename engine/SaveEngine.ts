// Save Engine — LocalStorage-based persistence with IndexedDB fallback

export interface SaveSlot {
  id: string;
  caseId: string;
  caseTitle: string;
  timestamp: number;
  phase: string;
  score: number;
  timeElapsed: number;
  discoveredEvidence: string[];
  connectedClues: [string, string][];
  interrogatedSuspects: string[];
  chatHistories: Record<string, ChatMessage[]>;
}

export interface ChatMessage {
  role: 'player' | 'suspect';
  content: string;
  timestamp: number;
}

export interface PlayerStats {
  totalCasesPlayed: number;
  totalCasesSolved: number;
  totalScore: number;
  averageAccuracy: number;
  fastestSolve: number | null;
  caseHistory: CaseResult[];
}

export interface CaseResult {
  caseId: string;
  caseTitle: string;
  grade: string;
  score: number;
  timeElapsed: number;
  solvedAt: number;
  correct: boolean;
}

const SAVE_KEY = 'ai_detective_saves';
const STATS_KEY = 'ai_detective_stats';

export const SaveEngine = {
  saveGame(slot: SaveSlot): void {
    try {
      const saves = this.getAllSaves();
      saves[slot.id] = slot;
      localStorage.setItem(SAVE_KEY, JSON.stringify(saves));
    } catch (e) {
      console.error('Save failed:', e);
    }
  },

  loadGame(slotId: string): SaveSlot | null {
    try {
      const saves = this.getAllSaves();
      return saves[slotId] ?? null;
    } catch {
      return null;
    }
  },

  getAllSaves(): Record<string, SaveSlot> {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  },

  deleteSave(slotId: string): void {
    try {
      const saves = this.getAllSaves();
      delete saves[slotId];
      localStorage.setItem(SAVE_KEY, JSON.stringify(saves));
    } catch (e) {
      console.error('Delete save failed:', e);
    }
  },

  hasSave(caseId: string): boolean {
    const saves = this.getAllSaves();
    return Object.values(saves).some(s => s.caseId === caseId);
  },

  getSaveForCase(caseId: string): SaveSlot | null {
    const saves = this.getAllSaves();
    return Object.values(saves).find(s => s.caseId === caseId) ?? null;
  },

  saveStats(stats: PlayerStats): void {
    try {
      localStorage.setItem(STATS_KEY, JSON.stringify(stats));
    } catch (e) {
      console.error('Stats save failed:', e);
    }
  },

  loadStats(): PlayerStats {
    try {
      const raw = localStorage.getItem(STATS_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return {
      totalCasesPlayed: 0,
      totalCasesSolved: 0,
      totalScore: 0,
      averageAccuracy: 0,
      fastestSolve: null,
      caseHistory: [],
    };
  },

  recordCaseResult(result: CaseResult): void {
    const stats = this.loadStats();
    stats.totalCasesPlayed += 1;
    if (result.correct) stats.totalCasesSolved += 1;
    stats.totalScore += result.score;
    stats.caseHistory.unshift(result);
    if (stats.caseHistory.length > 20) stats.caseHistory.pop();
    const solved = stats.caseHistory.filter(c => c.correct);
    stats.averageAccuracy = stats.totalCasesPlayed > 0
      ? Math.round((stats.totalCasesSolved / stats.totalCasesPlayed) * 100)
      : 0;
    if (result.correct) {
      stats.fastestSolve = stats.fastestSolve === null
        ? result.timeElapsed
        : Math.min(stats.fastestSolve, result.timeElapsed);
    }
    this.saveStats(stats);
  },

  clearAll(): void {
    localStorage.removeItem(SAVE_KEY);
    localStorage.removeItem(STATS_KEY);
  },
};
