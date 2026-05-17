// ========================
// Spelling Check — Multiple Choice Mode
// Shows definition + 4 word options (1 correct + 3 distractors)
// Correct → flash sky blue → auto-advance
// Wrong → flash peach → show correct answer → add to wrong-word list
// ========================

import { useState, useMemo } from 'react';
import { MacaronColors, MacaronShadows, MacaronRadius, MacaronFont } from '../../constants/theme';
import type { VocabWord } from '../../types';

interface SpellingCheckProps {
  word: VocabWord;
  /** All words in the current category for distractor generation */
  allWords: VocabWord[];
  onCorrect: () => void;
  onWrong: () => void;
  onNext: () => void;
}

function pickDistractors(correct: VocabWord, pool: VocabWord[]): string[] {
  const others = pool
    .filter((w) => w.id !== correct.id)
    .map((w) => w.word);

  // Shuffle and pick up to 3
  const shuffled = [...others].sort(() => Math.random() - 0.5);
  const picked = shuffled.slice(0, 3);

  // If we don't have enough from the pool, generate similar-looking ones
  while (picked.length < 3) {
    const variants = [
      correct.word.slice(0, -1) + 'e',
      correct.word + 's',
      correct.word.replace(/[aeiou]/g, (m) => {
        const map: Record<string, string> = { a: 'e', e: 'i', i: 'o', o: 'u', u: 'a' };
        return map[m] || m;
      }),
    ];
    for (const v of variants) {
      if (v !== correct.word && !picked.includes(v) && picked.length < 3) {
        picked.push(v);
      }
    }
  }

  return picked;
}

export function SpellingCheck({ word, allWords, onCorrect, onWrong, onNext }: SpellingCheckProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const [result, setResult] = useState<'none' | 'correct' | 'wrong'>('none');

  const options = useMemo(() => {
    const distractors = pickDistractors(word, allWords);
    const opts = [word.word, ...distractors];
    // Shuffle so correct isn't always first
    return opts.sort(() => Math.random() - 0.5);
  }, [word.id, allWords]);

  const handleSelect = (option: string) => {
    if (result !== 'none') return; // already answered

    setSelected(option);
    const isCorrect = option === word.word;

    if (isCorrect) {
      setResult('correct');
      onCorrect();
      setTimeout(() => {
        setSelected(null);
        setResult('none');
        onNext();
      }, 700);
    } else {
      setResult('wrong');
      onWrong();
    }
  };

  const tryAgain = () => {
    setSelected(null);
    setResult('none');
  };

  const getOptionStyle = (option: string): React.CSSProperties => {
    const isSelected = selected === option;
    const isCorrectOption = option === word.word;

    let bg: string = MacaronColors.white;
    let border: string = MacaronColors.border;

    if (result === 'correct' && isSelected) {
      bg = MacaronColors.skyBlue;
      border = MacaronColors.skyBlue;
    } else if (result === 'wrong') {
      if (isSelected) {
        bg = MacaronColors.peach;
        border = MacaronColors.peach;
      } else if (isCorrectOption) {
        // Reveal the correct answer
        bg = MacaronColors.skyBlue;
        border = MacaronColors.skyBlue;
      }
    } else if (isSelected) {
      bg = MacaronColors.lilac;
    }

    return {
      width: '100%',
      padding: '14px 18px',
      border: `2px solid ${border}`,
      borderRadius: MacaronRadius.md,
      background: bg,
      color: MacaronColors.text,
      fontFamily: MacaronFont.sans,
      fontSize: MacaronFont.size.base,
      fontWeight: 600,
      cursor: result !== 'none' ? 'default' : 'pointer',
      transition: 'all 0.25s ease',
      textAlign: 'center' as const,
      letterSpacing: '0.03em',
    };
  };

  return (
    <div
      style={{
        background: result === 'correct'
          ? MacaronColors.skyBlue
          : result === 'wrong'
          ? MacaronColors.peach
          : MacaronColors.white,
        borderRadius: MacaronRadius.lg,
        boxShadow: MacaronShadows.card,
        padding: '32px',
        maxWidth: '460px',
        width: '100%',
        transition: 'background 0.3s ease',
      }}
    >
      {/* Prompt — definition */}
      <div style={{ textAlign: 'center', marginBottom: '28px' }}>
        <p
          style={{
            fontFamily: MacaronFont.sans,
            fontSize: MacaronFont.size.lg,
            color: MacaronColors.textSecondary,
            margin: '0 0 2px 0',
          }}
        >
          Which word matches this definition?
        </p>
        <p
          style={{
            fontFamily: MacaronFont.sans,
            fontSize: MacaronFont.size.xl,
            fontWeight: 600,
            color: MacaronColors.text,
            margin: 0,
            lineHeight: 1.5,
          }}
        >
          {word.definition}
        </p>
      </div>

      {/* Options */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {options.map((option) => (
          <button
            key={option}
            onClick={() => handleSelect(option)}
            style={getOptionStyle(option)}
          >
            {option}
          </button>
        ))}
      </div>

      {/* Feedback */}
      {result === 'wrong' && (
        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <p
            style={{
              fontFamily: MacaronFont.sans,
              fontSize: MacaronFont.size.sm,
              color: MacaronColors.text,
              margin: '0 0 12px 0',
            }}
          >
            The correct answer is <strong>{word.word}</strong> {word.phonetic}
          </p>
          <button
            onClick={tryAgain}
            style={{
              padding: '10px 28px',
              border: 'none',
              borderRadius: MacaronRadius.full,
              background: MacaronColors.lilac,
              color: MacaronColors.text,
              fontFamily: MacaronFont.sans,
              fontWeight: 600,
              fontSize: MacaronFont.size.sm,
              cursor: 'pointer',
            }}
          >
            Try Next Word
          </button>
        </div>
      )}

      {result === 'correct' && (
        <p
          style={{
            textAlign: 'center',
            fontFamily: MacaronFont.sans,
            fontSize: MacaronFont.size.sm,
            color: MacaronColors.text,
            marginTop: '16px',
            fontWeight: 600,
          }}
        >
          Perfect!
        </p>
      )}
    </div>
  );
}
