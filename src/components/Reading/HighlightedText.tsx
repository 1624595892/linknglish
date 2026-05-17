// ========================
// Reading Passage with Inline Word Highlighting
// Words are inline-block so they never break mid-word.
// Popover is rendered as a child of the word span
// with position:absolute, so it follows the word on scroll.
// ========================

import { useState } from 'react';
import { MacaronColors, MacaronRadius, MacaronFont } from '../../constants/theme';
import type { ReadingPassage, AnnotatedToken } from '../../types';
import { WordPopover } from '../Speaking/WordPopover';

interface HighlightedTextProps {
  passage: ReadingPassage;
}

export function HighlightedText({ passage }: HighlightedTextProps) {
  // Track which token has an open popover by its unique charStart
  const [activePopoverKey, setActivePopoverKey] = useState<string | null>(null);

  const handleWordClick = (token: AnnotatedToken) => {
    if (!token.isVocab || !token.definition) return;
    const key = `${token.charStart}`;
    setActivePopoverKey((prev) => (prev === key ? null : key));
  };

  return (
    <div>
      {/* Title */}
      <h2
        style={{
          fontFamily: MacaronFont.sans,
          fontSize: MacaronFont.size['2xl'],
          color: MacaronColors.text,
          marginBottom: '4px',
          fontWeight: 600,
        }}
      >
        {passage.title}
      </h2>
      {passage.author && (
        <p
          style={{
            fontFamily: MacaronFont.sans,
            fontSize: MacaronFont.size.sm,
            color: MacaronColors.textSecondary,
            marginBottom: '24px',
            fontStyle: 'italic',
          }}
        >
          — {passage.author}
        </p>
      )}

      {/* Paragraphs */}
      <div
        style={{
          fontFamily: MacaronFont.sans,
          fontSize: MacaronFont.size.lg,
          lineHeight: '2.2',
          color: MacaronColors.text,
          wordBreak: 'break-word',
          overflowWrap: 'break-word',
          textAlign: 'justify',
        }}
      >
        {passage.paragraphs.map((para) => (
          <p key={para.id} style={{ marginBottom: '20px' }}>
            {para.sentences.map((sentence) => (
              <span key={sentence.id}>
                {sentence.tokens.map((token) => {
                  const isVocab = token.isVocab;
                  const popoverOpen = activePopoverKey === `${token.charStart}`;

                  const bgColor = isVocab ? MacaronColors.lilac : 'transparent';

                  return (
                    <span
                      key={`${token.word}-${token.charStart}`}
                      onClick={() => handleWordClick(token)}
                      style={{
                        display: 'inline-block',
                        whiteSpace: 'nowrap',
                        position: 'relative',
                        background: bgColor,
                        borderRadius: MacaronRadius.sm,
                        padding: '2px 5px',
                        margin: '1px 2px',
                        cursor: isVocab ? 'pointer' : 'default',
                        fontWeight: isVocab ? 600 : 400,
                        transition: 'background 0.15s ease',
                        verticalAlign: 'baseline',
                      }}
                      title={isVocab ? token.definition : undefined}
                    >
                      {token.word}

                      {/* Popover — rendered inside the word span so it follows on scroll */}
                      {popoverOpen && token.definition && (
                        <WordPopover
                          word={token.word.replace(/[^a-zA-Z-']/g, '')}
                          definition={token.definition}
                          onClose={() => setActivePopoverKey(null)}
                        />
                      )}
                    </span>
                  );
                })}
                {/* Natural space between sentences */}
                {' '}
              </span>
            ))}
          </p>
        ))}
      </div>
    </div>
  );
}
