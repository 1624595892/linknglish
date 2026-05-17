// ========================
// Chat Bubble — renders a dialogue turn
// Words with definitions are clickable to show peach popover
// Popover is absolutely positioned inside the word span so it scrolls with the word.
// ========================

import { useState } from 'react';
import { MacaronColors, MacaronRadius, MacaronFont, MacaronShadows } from '../../constants/theme';
import { WordPopover } from './WordPopover';

interface ChatBubbleProps {
  turn: {
    id: string;
    role: 'user' | 'ai';
    text: string;
    tokens: { word: string; index: number; definition?: string }[];
  };
}

export function ChatBubble({ turn }: ChatBubbleProps) {
  // Track which token index has the open popover
  const [activeTokenIdx, setActiveTokenIdx] = useState<number | null>(null);

  const isUser = turn.role === 'user';

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: isUser ? 'flex-end' : 'flex-start',
      }}
    >
      {/* Role label */}
      <span
        style={{
          fontSize: MacaronFont.size.xs,
          color: MacaronColors.textSecondary,
          fontFamily: MacaronFont.sans,
          marginBottom: '4px',
          padding: '0 12px',
        }}
      >
        {isUser ? 'You' : 'AI Partner'}
      </span>

      {/* Bubble */}
      <div
        style={{
          maxWidth: '80%',
          padding: '14px 18px',
          borderRadius: isUser
            ? `${MacaronRadius.lg} ${MacaronRadius.lg} ${MacaronRadius.sm} ${MacaronRadius.lg}`
            : `${MacaronRadius.lg} ${MacaronRadius.lg} ${MacaronRadius.lg} ${MacaronRadius.sm}`,
          background: isUser ? MacaronColors.lilac : MacaronColors.white,
          boxShadow: MacaronShadows.card,
          border: `1px solid ${MacaronColors.border}`,
          fontFamily: MacaronFont.sans,
          fontSize: MacaronFont.size.base,
          lineHeight: 1.8,
          color: MacaronColors.text,
          wordBreak: 'break-word',
          overflowWrap: 'break-word',
        }}
      >
        {turn.tokens.map((token) => {
          const hasDefinition = !!token.definition;
          const popoverOpen = activeTokenIdx === token.index;

          return (
            <span
              key={`${token.word}-${token.index}`}
              onClick={(e) => {
                if (!hasDefinition) return;
                e.stopPropagation();
                setActiveTokenIdx((prev) => (prev === token.index ? null : token.index));
              }}
              style={{
                display: 'inline-block',
                whiteSpace: 'nowrap',
                position: 'relative',
                cursor: hasDefinition ? 'pointer' : 'default',
                background: hasDefinition ? MacaronColors.lilac : 'transparent',
                borderRadius: MacaronRadius.sm,
                padding: hasDefinition ? '1px 4px' : '0',
                fontWeight: hasDefinition ? 600 : 400,
                transition: 'background 0.15s ease',
                verticalAlign: 'baseline',
              }}
            >
              {token.word}

              {/* Popover as child — follows the word */}
              {popoverOpen && token.definition && (
                <WordPopover
                  word={token.word.replace(/[^a-zA-Z-'\s]/g, '')}
                  definition={token.definition}
                  onClose={() => setActiveTokenIdx(null)}
                />
              )}
            </span>
          );
        })}
      </div>
    </div>
  );
}
