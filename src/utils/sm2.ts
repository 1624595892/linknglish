// ========================
// SM-2 Improved Spaced Repetition Algorithm
// with streak-based bonus multiplier
// ========================

import type { WordReviewState } from '../types';

/** Quality score: 0 (complete blackout) to 5 (perfect response) */
export type Quality = 0 | 1 | 2 | 3 | 4 | 5;

/** Default initial review state for a brand-new word */
export function createInitialReviewState(): WordReviewState {
  return {
    interval: 0,
    repetition: 0,
    efactor: 2.5,
    nextReviewDate: new Date().toISOString().split('T')[0],
    correctStreak: 0,
  };
}

/**
 * Streak bonus multiplier.
 * When correctStreak >= 3, apply a frequency coefficient of 2.0
 * so well-known words are reviewed less often.
 */
const STREAK_BONUS_THRESHOLD = 3;
const STREAK_FREQUENCY_MULTIPLIER = 2.0;

/**
 * Calculate the next interval using the SM-2 algorithm,
 * enhanced with a streak bonus.
 */
function calculateInterval(
  currentInterval: number,
  efactor: number,
  repetition: number,
  correctStreak: number
): number {
  let interval: number;

  if (repetition === 0) {
    interval = 1;
  } else if (repetition === 1) {
    interval = 6;
  } else {
    interval = Math.round(currentInterval * efactor);
  }

  // Streak bonus: if user consistently answers correctly,
  // multiply interval to reduce review frequency
  if (correctStreak >= STREAK_BONUS_THRESHOLD) {
    interval = Math.round(interval * STREAK_FREQUENCY_MULTIPLIER);
  }

  return interval;
}

/**
 * Calculate the new easiness factor based on response quality.
 * EF' = EF + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
 * Minimum EF is 1.3.
 */
function calculateEFactor(currentEF: number, quality: Quality): number {
  const delta = 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02);
  const newEF = currentEF + delta;
  return Math.max(1.3, newEF);
}

/**
 * Compute next review date given an interval in days.
 */
function computeNextReviewDate(interval: number): string {
  const date = new Date();
  date.setDate(date.getDate() + interval);
  return date.toISOString().split('T')[0];
}

export interface SM2Result {
  reviewState: WordReviewState;
  /** Whether the answer was correct enough to count */
  passed: boolean;
}

/**
 * Main SM-2 review function.
 *
 * @param state — current review state of the word
 * @param quality — user response quality (0-5)
 *   5 = perfect, no hesitation
 *   4 = correct, slight hesitation
 *   3 = correct, significant difficulty
 *   2 = incorrect, but correct answer seemed easy to recall upon seeing it
 *   1 = incorrect, correct answer was remembered
 *   0 = complete blackout
 * @returns updated review state + whether it passed
 */
export function sm2Review(state: WordReviewState, quality: Quality): SM2Result {
  const passed = quality >= 3;

  if (passed) {
    const newRepetition = state.repetition + 1;
    const newStreak = state.correctStreak + 1;
    const newEF = calculateEFactor(state.efactor, quality);
    const newInterval = calculateInterval(
      state.interval,
      newEF,
      newRepetition,
      newStreak
    );

    return {
      passed: true,
      reviewState: {
        interval: newInterval,
        repetition: newRepetition,
        efactor: newEF,
        nextReviewDate: computeNextReviewDate(newInterval),
        correctStreak: newStreak,
      },
    };
  }

  // Failed — reset repetition and streak
  return {
    passed: false,
    reviewState: {
      interval: 1,
      repetition: 0,
      efactor: Math.max(1.3, state.efactor - 0.2),
      nextReviewDate: computeNextReviewDate(1),
      correctStreak: 0,
    },
  };
}

/**
 * Get all words due for review today.
 */
export function getDueWords<T extends { reviewState: WordReviewState }>(words: T[]): T[] {
  const today = new Date().toISOString().split('T')[0];
  return words.filter((w) => w.reviewState.nextReviewDate <= today);
}

/**
 * Calculate mastery level as a percentage (for display).
 */
export function getMasteryLevel(state: WordReviewState): number {
  if (state.repetition === 0) return 0;
  if (state.repetition === 1) return 20;
  // Each repetition beyond 1 adds ~15%, capped by efactor
  const base = Math.min(state.repetition * 15, 85);
  const efBonus = Math.min((state.efactor - 1.3) * 10, 15);
  return Math.min(100, base + efBonus);
}
