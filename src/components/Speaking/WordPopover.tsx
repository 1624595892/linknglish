// ========================
// Peach Word Definition Popover
// Absolutely positioned inside its parent word span — scrolls with the word.
// ========================

import { useEffect, useRef } from 'react';
import { MacaronColors, MacaronShadows, MacaronRadius, MacaronFont } from '../../constants/theme';

interface WordPopoverProps {
  word: string;
  definition: string;
  onClose: () => void;
  phonetic?: string;
}

export function WordPopover({ word, definition, onClose, phonetic }: WordPopoverProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onClose]);

  return (
    <div
      ref={ref}
      style={{
        position: 'absolute',
        bottom: '100%',
        left: '50%',
        transform: 'translate(-50%, -8px)',
        background: MacaronColors.peach,
        borderRadius: MacaronRadius.md,
        boxShadow: MacaronShadows.popover,
        padding: '14px 18px',
        zIndex: 1000,
        maxWidth: '320px',
        minWidth: '180px',
        width: 'max-content',
        fontFamily: MacaronFont.sans,
        animation: 'popInAbsolute 0.2s ease',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          gap: '8px',
          marginBottom: '6px',
        }}
      >
        <span
          style={{
            fontWeight: 700,
            fontSize: MacaronFont.size.lg,
            color: MacaronColors.text,
          }}
        >
          {word}
        </span>
        {phonetic && (
          <span
            style={{
              fontSize: MacaronFont.size.sm,
              color: MacaronColors.textSecondary,
            }}
          >
            {phonetic}
          </span>
        )}
      </div>
      <p
        style={{
          margin: 0,
          fontSize: MacaronFont.size.base,
          color: MacaronColors.text,
          lineHeight: 1.5,
        }}
      >
        {definition}
      </p>
      {/* Arrow pointing down to the word */}
      <div
        style={{
          position: 'absolute',
          bottom: '-6px',
          left: '50%',
          transform: 'translateX(-50%) rotate(45deg)',
          width: '12px',
          height: '12px',
          background: MacaronColors.peach,
        }}
      />
    </div>
  );
}
