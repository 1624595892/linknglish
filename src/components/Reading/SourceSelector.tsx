import { MacaronColors, MacaronRadius, MacaronFont } from '../../constants/theme';
import type { TextSourceMode } from '../../types';
import { TextSourceLabels } from '../../types';

interface SourceSelectorProps {
  active: TextSourceMode;
  onChange: (mode: TextSourceMode) => void;
}

const sources: TextSourceMode[] = ['ai-contextual', 'news', 'literature', 'cultural'];

const sourceIcons: Record<TextSourceMode, string> = {
  'ai-contextual': 'AI',
  news: 'N',
  literature: 'L',
  cultural: 'C',
};

export function SourceSelector({ active, onChange }: SourceSelectorProps) {
  return (
    <div
      style={{
        display: 'flex',
        gap: '8px',
        flexWrap: 'wrap',
        marginBottom: '24px',
      }}
    >
      {sources.map((mode) => {
        const isActive = mode === active;
        return (
          <button
            key={mode}
            onClick={() => onChange(mode)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 18px',
              border: isActive ? 'none' : `1px solid ${MacaronColors.border}`,
              borderRadius: MacaronRadius.full,
              background: isActive ? MacaronColors.lilac : 'transparent',
              color: MacaronColors.text,
              fontFamily: MacaronFont.sans,
              fontSize: MacaronFont.size.sm,
              fontWeight: isActive ? 600 : 400,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
          >
            <span
              style={{
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                background: isActive ? MacaronColors.white : MacaronColors.skyBlue,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: MacaronFont.size.xs,
                fontWeight: 700,
                color: MacaronColors.text,
              }}
            >
              {sourceIcons[mode]}
            </span>
            {TextSourceLabels[mode]}
          </button>
        );
      })}
    </div>
  );
}
