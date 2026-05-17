// ========================
// Global Zustand Store — App State
// ========================

import { create } from 'zustand';
import type {
  VocabWord,
  WordCategory,
  AppTab,
  CheckInRecord,
  Scenario,
  ReadingPassage,
  MonthlyTest,
  TextSourceMode,
} from '../types';
import { allWords } from '../data/wordBanks';
import { sm2Review } from '../utils/sm2';
import type { Quality } from '../utils/sm2';

interface AppState {
  // Navigation
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;

  // Vocabulary
  words: VocabWord[];
  activeCategory: WordCategory;
  setActiveCategory: (cat: WordCategory) => void;
  reviewWord: (wordId: string, quality: Quality) => void;
  getWordsForReview: () => VocabWord[];
  getWrongWords: () => VocabWord[];

  // Speaking
  currentScenario: Scenario | null;
  setScenario: (s: Scenario | null) => void;

  // Reading
  currentPassage: ReadingPassage | null;
  setPassage: (p: ReadingPassage | null) => void;
  activeTextSource: TextSourceMode;
  setActiveTextSource: (mode: TextSourceMode) => void;

  // Check-in
  checkIns: CheckInRecord[];
  addCheckIn: (record: CheckInRecord) => void;
  getTodayCheckIn: () => CheckInRecord | undefined;

  // Monthly test
  currentTest: MonthlyTest | null;
  setCurrentTest: (t: MonthlyTest | null) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  activeTab: 'vocabulary',
  setActiveTab: (tab) => set({ activeTab: tab }),

  words: allWords,
  activeCategory: 'daily-life',
  setActiveCategory: (cat) => set({ activeCategory: cat }),

  reviewWord: (wordId, quality) => {
    set((state) => ({
      words: state.words.map((w) => {
        if (w.id !== wordId) return w;
        const result = sm2Review(w.reviewState, quality);
        return {
          ...w,
          reviewState: result.reviewState,
          wrongCount: result.passed ? w.wrongCount : w.wrongCount + 1,
          lastWrongDate: result.passed
            ? w.lastWrongDate
            : new Date().toISOString().split('T')[0],
        };
      }),
    }));
  },

  getWordsForReview: () => {
    const today = new Date().toISOString().split('T')[0];
    return get().words.filter((w) => w.reviewState.nextReviewDate <= today);
  },

  getWrongWords: () => {
    return get().words.filter((w) => w.wrongCount > 0);
  },

  currentScenario: null,
  setScenario: (s) => set({ currentScenario: s }),

  currentPassage: null,
  setPassage: (p) => set({ currentPassage: p }),
  activeTextSource: 'ai-contextual',
  setActiveTextSource: (mode) => set({ activeTextSource: mode }),

  checkIns: [],
  addCheckIn: (record) => {
    set((state) => ({
      checkIns: [
        ...state.checkIns.filter((c) => c.date !== record.date),
        record,
      ],
    }));
  },
  getTodayCheckIn: () => {
    const today = new Date().toISOString().split('T')[0];
    return get().checkIns.find((c) => c.date === today);
  },

  currentTest: null,
  setCurrentTest: (t) => set({ currentTest: t }),
}));
