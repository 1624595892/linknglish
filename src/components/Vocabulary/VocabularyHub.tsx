// ========================
// Vocabulary Hub — Smart Word Learning
// Two modes: Flip Cards & Spelling Check
// ========================

import { useState, useMemo } from 'react';
import { CategorySelector } from './CategorySelector';
import { WordCard } from './WordCard';
import { SpellingCheck } from './SpellingCheck';
import { useAppStore } from '../../store/useAppStore';
import { getDueWords } from '../../utils/sm2';
import { MacaronColors, MacaronFont, MacaronRadius } from '../../constants/theme';

type PracticeMode = 'flashcard' | 'spelling';

export function VocabularyHub() {
  const {
    words,
    activeCategory,
    setActiveCategory,
    reviewWord,
  } = useAppStore();

  const [practiceMode, setPracticeMode] = useState<PracticeMode>('flashcard');
  const [currentIndex, setCurrentIndex] = useState(0);

  // Filter words by category
  const categoryWords = useMemo(
    () => words.filter((w) => w.category === activeCategory),
    [words, activeCategory]
  );

  // Get words due for review, or just use all from category
  const dueWords = useMemo(
    () => getDueWords(categoryWords),
    [categoryWords]
  );

  const reviewPool = dueWords.length > 0 ? dueWords : categoryWords;

  const currentWord = reviewPool[currentIndex % reviewPool.length];

  const handleCorrect = () => {
    if (currentWord) {
      reviewWord(currentWord.id, practiceMode === 'spelling' ? 5 : 4);
    }
  };

  const handleWrong = () => {
    if (currentWord) {
      reviewWord(currentWord.id, 1);
    }
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % reviewPool.length);
  };

  // Stats — mastered = correctStreak >= 3 (truly internalised)
  const totalDue = dueWords.length;
  const mastered = categoryWords.filter(
    (w) => w.reviewState.correctStreak >= 3
  ).length;

  return (
    <div
      style={{
        maxWidth: '720px',
        margin: '0 auto',
        padding: '32px 20px',
      }}
    >
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <h1
          style={{
            fontFamily: MacaronFont.sans,
            fontSize: MacaronFont.size['3xl'],
            fontWeight: 700,
            color: MacaronColors.text,
            margin: '0 0 8px 0',
          }}
        >
          Vocabulary Hub
        </h1>
        <p
          style={{
            fontFamily: MacaronFont.sans,
            fontSize: MacaronFont.size.sm,
            color: MacaronColors.textSecondary,
            margin: 0,
          }}
        >
          SM-2 spaced repetition with streak bonus. Flip cards or test your spelling.
        </p>
      </div>

      {/* Stats bar */}
      <div
        style={{
          display: 'flex',
          gap: '24px',
          marginBottom: '24px',
          padding: '16px 20px',
          background: MacaronColors.white,
          borderRadius: MacaronRadius.lg,
          border: `1px solid ${MacaronColors.border}`,
        }}
      >
        <Stat label="Due Today" value={totalDue} color={MacaronColors.peach} />
        <Stat label="Mastered" value={mastered} color={MacaronColors.skyBlue} />
        <Stat label="Total" value={categoryWords.length} color={MacaronColors.lilac} />
      </div>

      {/* Category Selector */}
      <div style={{ marginBottom: '20px' }}>
        <CategorySelector active={activeCategory} onChange={(cat) => {
          setActiveCategory(cat);
          setCurrentIndex(0);
        }} />
      </div>

      {/* Mode Toggle */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          marginBottom: '24px',
          justifyContent: 'center',
        }}
      >
        <button
          onClick={() => setPracticeMode('flashcard')}
          style={{
            padding: '10px 24px',
            borderRadius: MacaronRadius.full,
            border: practiceMode === 'flashcard' ? 'none' : `1px solid ${MacaronColors.border}`,
            background: practiceMode === 'flashcard' ? MacaronColors.lilac : 'transparent',
            color: MacaronColors.text,
            fontFamily: MacaronFont.sans,
            fontWeight: practiceMode === 'flashcard' ? 600 : 400,
            cursor: 'pointer',
            fontSize: MacaronFont.size.sm,
            transition: 'all 0.2s ease',
          }}
        >
          Flip Cards
        </button>
        <button
          onClick={() => setPracticeMode('spelling')}
          style={{
            padding: '10px 24px',
            borderRadius: MacaronRadius.full,
            border: practiceMode === 'spelling' ? 'none' : `1px solid ${MacaronColors.border}`,
            background: practiceMode === 'spelling' ? MacaronColors.lilac : 'transparent',
            color: MacaronColors.text,
            fontFamily: MacaronFont.sans,
            fontWeight: practiceMode === 'spelling' ? 600 : 400,
            cursor: 'pointer',
            fontSize: MacaronFont.size.sm,
            transition: 'all 0.2s ease',
          }}
        >
          Spelling Check
        </button>
      </div>

      {/* Practice Area */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          marginBottom: '24px',
        }}
      >
        {currentWord ? (
          practiceMode === 'flashcard' ? (
            <WordCard
              key={`${currentWord.id}-${currentIndex}`}
              word={currentWord}
              onCorrect={handleCorrect}
              onNext={handleNext}
            />
          ) : (
            <SpellingCheck
              key={`${currentWord.id}-${currentIndex}`}
              word={currentWord}
              allWords={categoryWords}
              onCorrect={handleCorrect}
              onWrong={handleWrong}
              onNext={handleNext}
            />
          )
        ) : (
          <p style={{ color: MacaronColors.textSecondary, fontFamily: MacaronFont.sans }}>
            No words in this category yet. Add more words to start learning!
          </p>
        )}
      </div>

      {/* Progress */}
      {currentWord && (
        <div style={{ textAlign: 'center' }}>
          <span
            style={{
              fontFamily: MacaronFont.sans,
              fontSize: MacaronFont.size.sm,
              color: MacaronColors.textSecondary,
            }}
          >
            {currentIndex + 1} / {reviewPool.length} words
          </span>
          <div
            style={{
              marginTop: '8px',
              height: '4px',
              background: MacaronColors.border,
              borderRadius: '2px',
              overflow: 'hidden',
              maxWidth: '400px',
              margin: '8px auto 0',
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${((currentIndex + 1) / reviewPool.length) * 100}%`,
                background: MacaronColors.lilac,
                borderRadius: '2px',
                transition: 'width 0.3s ease',
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div style={{ textAlign: 'center', flex: 1 }}>
      <div
        style={{
          fontFamily: MacaronFont.sans,
          fontSize: MacaronFont.size['2xl'],
          fontWeight: 700,
          color,
        }}
      >
        {value}
      </div>
      <div
        style={{
          fontFamily: MacaronFont.sans,
          fontSize: MacaronFont.size.xs,
          color: MacaronColors.textSecondary,
          marginTop: '2px',
        }}
      >
        {label}
      </div>
    </div>
  );
}
