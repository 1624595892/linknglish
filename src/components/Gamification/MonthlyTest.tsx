// ========================
// Monthly Test — Personalized exam from wrong words & reading history
// ========================

import { useState, useMemo } from 'react';
import { MacaronColors, MacaronRadius, MacaronFont, MacaronShadows } from '../../constants/theme';
import { useAppStore } from '../../store/useAppStore';
import { Button } from '../common/Button';
import type { TestQuestion } from '../../types';

export function MonthlyTest() {
  const { getWrongWords } = useAppStore();
  const wrongWords = getWrongWords();

  const [started, setStarted] = useState(false);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState<number | null>(null);

  // Generate test questions from wrong words
  const questions: TestQuestion[] = useMemo(() => {
    const spellingQs: TestQuestion[] = wrongWords.slice(0, 5).map((w) => ({
      id: `spell-${w.id}`,
      type: 'spelling',
      targetWord: w.word,
      prompt: `Spell the word that means: "${w.definition}"`,
      correctAnswer: w.word,
      contextSentence: w.exampleSentence.replace(w.word, '_____'),
    }));

    const clozeQs: TestQuestion[] = wrongWords.slice(0, 5).map((w) => ({
      id: `cloze-${w.id}`,
      type: 'cloze',
      targetWord: w.word,
      prompt: 'Fill in the blank with the correct word.',
      correctAnswer: w.word,
      contextSentence: w.exampleSentence.replace(w.word, '_____'),
    }));

    return [...spellingQs, ...clozeQs];
  }, [wrongWords]);

  const handleAnswer = (qId: string, answer: string) => {
    setAnswers((prev) => ({ ...prev, [qId]: answer }));
  };

  const handleSubmit = () => {
    let correct = 0;
    for (const q of questions) {
      if (
        answers[q.id]?.trim().toLowerCase() === q.correctAnswer.toLowerCase()
      ) {
        correct++;
      }
    }
    setScore(correct);
    setSubmitted(true);
  };

  const handleRetry = () => {
    setStarted(false);
    setCurrentQ(0);
    setAnswers({});
    setSubmitted(false);
    setScore(null);
  };

  if (!started) {
    return (
      <div
        style={{
          background: MacaronColors.white,
          borderRadius: MacaronRadius.lg,
          padding: '32px',
          border: `1px solid ${MacaronColors.border}`,
          textAlign: 'center',
        }}
      >
        <h3
          style={{
            fontFamily: MacaronFont.sans,
            fontSize: MacaronFont.size.xl,
            fontWeight: 700,
            color: MacaronColors.text,
            margin: '0 0 12px 0',
          }}
        >
          Monthly Review Test
        </h3>
        <p
          style={{
            fontFamily: MacaronFont.sans,
            fontSize: MacaronFont.size.sm,
            color: MacaronColors.textSecondary,
            margin: '0 0 8px 0',
          }}
        >
          {questions.length > 0
            ? `${questions.length} questions based on your wrong words from this month.`
            : "You haven't made any mistakes this month — nothing to test!"}
        </p>
        {questions.length > 0 && (
          <div style={{ marginTop: '20px' }}>
            <Button onClick={() => setStarted(true)}>Start Test</Button>
          </div>
        )}
      </div>
    );
  }

  if (submitted && score !== null) {
    const pct = Math.round((score / questions.length) * 100);
    const bgColor = pct >= 80 ? MacaronColors.skyBlue : pct >= 50 ? MacaronColors.lilac : MacaronColors.peach;

    return (
      <div
        style={{
          background: MacaronColors.white,
          borderRadius: MacaronRadius.lg,
          padding: '32px',
          border: `1px solid ${MacaronColors.border}`,
          textAlign: 'center',
        }}
      >
        <div
          style={{
            width: '100px',
            height: '100px',
            borderRadius: '50%',
            background: bgColor,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 20px',
            fontFamily: MacaronFont.sans,
            fontSize: MacaronFont.size['3xl'],
            fontWeight: 700,
            color: MacaronColors.text,
          }}
        >
          {pct}%
        </div>
        <h3
          style={{
            fontFamily: MacaronFont.sans,
            fontSize: MacaronFont.size.xl,
            fontWeight: 700,
            color: MacaronColors.text,
            margin: '0 0 8px 0',
          }}
        >
          {pct >= 80 ? 'Excellent!' : pct >= 50 ? 'Good effort!' : 'Keep practicing!'}
        </h3>
        <p
          style={{
            fontFamily: MacaronFont.sans,
            fontSize: MacaronFont.size.sm,
            color: MacaronColors.textSecondary,
            margin: '0 0 20px 0',
          }}
        >
          You scored {score} out of {questions.length}
        </p>

        {/* Review answers */}
        <div style={{ textAlign: 'left', marginBottom: '20px' }}>
          {questions.map((q) => {
            const userAnswer = answers[q.id] || '';
            const isCorrect =
              userAnswer.trim().toLowerCase() === q.correctAnswer.toLowerCase();
            return (
              <div
                key={q.id}
                style={{
                  padding: '12px',
                  marginBottom: '8px',
                  borderRadius: MacaronRadius.sm,
                  background: isCorrect ? MacaronColors.skyBlue : MacaronColors.peach,
                  fontFamily: MacaronFont.sans,
                  fontSize: MacaronFont.size.sm,
                }}
              >
                <div style={{ fontWeight: 600, color: MacaronColors.text }}>
                  {q.prompt}
                </div>
                <div style={{ color: MacaronColors.textSecondary, marginTop: '4px' }}>
                  Your answer: <strong>{userAnswer || '(blank)'}</strong>
                  {!isCorrect && (
                    <span> — Correct: <strong>{q.correctAnswer}</strong></span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <Button onClick={handleRetry} variant="ghost">
          Retry Test
        </Button>
      </div>
    );
  }

  // Test in progress
  const q = questions[currentQ];

  return (
    <div
      style={{
        background: MacaronColors.white,
        borderRadius: MacaronRadius.lg,
        padding: '32px',
        border: `1px solid ${MacaronColors.border}`,
        maxWidth: '560px',
        margin: '0 auto',
      }}
    >
      {/* Progress */}
      <div style={{ marginBottom: '20px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginBottom: '8px',
          }}
        >
          <span style={{ fontFamily: MacaronFont.sans, fontSize: MacaronFont.size.sm, color: MacaronColors.textSecondary }}>
            Question {currentQ + 1} of {questions.length}
          </span>
          <span style={{ fontFamily: MacaronFont.sans, fontSize: MacaronFont.size.sm, color: MacaronColors.textSecondary }}>
            {q.type === 'spelling' ? 'Spelling' : 'Fill in the blank'}
          </span>
        </div>
        <div
          style={{
            height: '4px',
            background: MacaronColors.border,
            borderRadius: '2px',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${((currentQ + 1) / questions.length) * 100}%`,
              background: MacaronColors.lilac,
              borderRadius: '2px',
              transition: 'width 0.3s ease',
            }}
          />
        </div>
      </div>

      {/* Question */}
      <div style={{ marginBottom: '24px' }}>
        <p
          style={{
            fontFamily: MacaronFont.sans,
            fontSize: MacaronFont.size.lg,
            color: MacaronColors.text,
            margin: '0 0 12px 0',
            lineHeight: 1.6,
          }}
        >
          {q.prompt}
        </p>
        {q.contextSentence && (
          <p
            style={{
              fontFamily: MacaronFont.sans,
              fontSize: MacaronFont.size.base,
              color: MacaronColors.textSecondary,
              fontStyle: 'italic',
              margin: 0,
              padding: '12px 16px',
              background: MacaronColors.cream,
              borderRadius: MacaronRadius.sm,
            }}
          >
            {q.contextSentence}
          </p>
        )}
      </div>

      {/* Input */}
      <input
        type="text"
        value={answers[q.id] || ''}
        onChange={(e) => handleAnswer(q.id, e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            if (currentQ < questions.length - 1) {
              setCurrentQ(currentQ + 1);
            } else {
              handleSubmit();
            }
          }
        }}
        placeholder="Type your answer..."
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        style={{
          width: '100%',
          padding: '14px 18px',
          fontSize: MacaronFont.size.xl,
          fontFamily: MacaronFont.sans,
          color: MacaronColors.text,
          background: MacaronColors.cream,
          border: `2px solid ${MacaronColors.border}`,
          borderRadius: MacaronRadius.md,
          outline: 'none',
          boxSizing: 'border-box',
          textAlign: 'center',
          letterSpacing: '0.05em',
          marginBottom: '20px',
        }}
      />

      {/* Navigation */}
      <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
        <Button
          variant="ghost"
          onClick={() => setCurrentQ(Math.max(0, currentQ - 1))}
          disabled={currentQ === 0}
        >
          Previous
        </Button>
        {currentQ < questions.length - 1 ? (
          <Button onClick={() => setCurrentQ(currentQ + 1)}>
            Next
          </Button>
        ) : (
          <Button onClick={handleSubmit} variant="success">
            Submit Test
          </Button>
        )}
      </div>
    </div>
  );
}
