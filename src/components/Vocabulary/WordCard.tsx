// ========================
// Macaron Flip Card — Definition on front, word on back
// Flip to reveal the word + auto-pronounce via speechSynthesis
// "Got It!" records the correct answer and advances to next word.
// ========================

import { useState, useEffect } from 'react';
import { MacaronColors, MacaronShadows, MacaronRadius, MacaronFont } from '../../constants/theme';
import { getMasteryLevel } from '../../utils/sm2';
import type { VocabWord } from '../../types';

function speakWord(word: string) {
  speechSynthesis.cancel();
  const doSpeak = () => {
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = 'en-US';
    utterance.rate = 0.85;
    const voices = speechSynthesis.getVoices();
    const enVoice = voices.find((v) => v.lang.startsWith('en'));
    if (enVoice) utterance.voice = enVoice;
    speechSynthesis.speak(utterance);
  };
  const voices = speechSynthesis.getVoices();
  if (voices.length === 0) {
    speechSynthesis.onvoiceschanged = () => {
      speechSynthesis.onvoiceschanged = null;
      doSpeak();
    };
  } else {
    doSpeak();
  }
}

interface WordCardProps {
  word: VocabWord;
  onCorrect: () => void;
  onNext: () => void;
}

export function WordCard({ word, onCorrect, onNext }: WordCardProps) {
  const [flipped, setFlipped] = useState(false);
  const [rating, setRating] = useState<'none' | 'correct'>('none');
  const mastery = getMasteryLevel(word.reviewState);

  // Speak the word only when flipping to the word side (back face)
  useEffect(() => {
    if (flipped) {
      speakWord(word.word);
    }
  }, [flipped, word.word]);

  const handleFlip = () => {
    setFlipped(!flipped);
  };

  const handleCorrect = (e: React.MouseEvent) => {
    e.stopPropagation();
    setRating('correct');
    onCorrect();
    // Jump directly to next word
    setFlipped(false);
    setRating('none');
    onNext();
  };

  const cardBg =
    rating === 'correct'
      ? MacaronColors.skyBlue
      : MacaronColors.white;

  return (
    <div
      onClick={handleFlip}
      style={{
        perspective: '1000px',
        cursor: 'pointer',
        width: '100%',
        maxWidth: '380px',
      }}
    >
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '240px',
          transition: 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
          transformStyle: 'preserve-3d',
          transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
        }}
      >
        {/* Front — Definition (question) */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backfaceVisibility: 'hidden',
            background: cardBg,
            borderRadius: MacaronRadius.lg,
            boxShadow: MacaronShadows.card,
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: '16px',
            border: `1px solid ${MacaronColors.border}`,
            transition: 'background 0.3s ease',
          }}
        >
          <p
            style={{
              fontFamily: MacaronFont.sans,
              fontSize: MacaronFont.size.lg,
              color: MacaronColors.text,
              lineHeight: 1.6,
              margin: 0,
              textAlign: 'center',
            }}
          >
            {word.definition}
          </p>
          <p
            style={{
              fontFamily: MacaronFont.sans,
              fontSize: MacaronFont.size.sm,
              color: MacaronColors.textSecondary,
              fontStyle: 'italic',
              margin: 0,
              textAlign: 'center',
              padding: '0 16px',
            }}
          >
            {word.exampleSentence.replace(new RegExp(word.word, 'i'), '_____')}
          </p>
          <span
            style={{
              fontSize: MacaronFont.size.xs,
              color: MacaronColors.textSecondary,
              fontFamily: MacaronFont.sans,
              textAlign: 'center',
            }}
          >
            Tap to reveal the word
          </span>
        </div>

        {/* Back — Word (answer) */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
            background: cardBg,
            borderRadius: MacaronRadius.lg,
            boxShadow: MacaronShadows.card,
            padding: '28px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            border: `1px solid ${MacaronColors.border}`,
            transition: 'background 0.3s ease',
          }}
        >
          <span
            style={{
              fontSize: MacaronFont.size['3xl'],
              fontWeight: 700,
              color: MacaronColors.text,
              fontFamily: MacaronFont.sans,
            }}
          >
            {word.word}
          </span>
          <span
            style={{
              fontSize: MacaronFont.size.sm,
              color: MacaronColors.textSecondary,
              fontFamily: MacaronFont.sans,
            }}
          >
            {word.phonetic}
          </span>
          <span
            style={{
              fontSize: MacaronFont.size.sm,
              color: MacaronColors.textSecondary,
              fontFamily: MacaronFont.sans,
              background: MacaronColors.lilac,
              padding: '2px 10px',
              borderRadius: MacaronRadius.full,
            }}
          >
            {word.partOfSpeech}
          </span>
          {/* Mastery bar */}
          <div style={{ width: '100%', marginTop: '8px' }}>
            <div
              style={{
                height: '3px',
                background: MacaronColors.border,
                borderRadius: '2px',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${mastery}%`,
                  background: MacaronColors.skyBlue,
                  borderRadius: '2px',
                  transition: 'width 0.5s ease',
                }}
              />
            </div>
          </div>
          <div style={{ marginTop: '4px', width: '100%' }}>
            <button
              onClick={handleCorrect}
              style={{
                width: '100%',
                padding: '10px',
                border: 'none',
                borderRadius: MacaronRadius.md,
                background: MacaronColors.skyBlue,
                color: MacaronColors.text,
                fontFamily: MacaronFont.sans,
                fontWeight: 600,
                cursor: 'pointer',
                fontSize: MacaronFont.size.sm,
              }}
            >
              Got It!
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
