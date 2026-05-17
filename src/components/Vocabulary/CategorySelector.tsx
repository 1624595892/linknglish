import { MacaronColors, MacaronRadius, MacaronFont } from '../../constants/theme';
import type { WordCategory } from '../../types';
import { WordCategoryLabels } from '../../types';

interface CategorySelectorProps {
  active: WordCategory;
  onChange: (cat: WordCategory) => void;
}

const categories: WordCategory[] = ['daily-life', 'advanced-writing', 'academic', 'memes-slang'];

const categoryEmoji: Record<WordCategory, string> = {
  'daily-life': '💬',
  'advanced-writing': '✍️',
  academic: '🔬',
  'memes-slang': '🔥',
};

export function CategorySelector({ active, onChange }: CategorySelectorProps) {
  return (
    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
      {categories.map((cat) => {
        const isActive = cat === active;
        return (
          <button
            key={cat}
            onClick={() => onChange(cat)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '10px 18px',
              borderRadius: MacaronRadius.full,
              border: isActive ? 'none' : `1px solid ${MacaronColors.border}`,
              background: isActive ? MacaronColors.lilac : 'transparent',
              color: MacaronColors.text,
              fontFamily: MacaronFont.sans,
              fontSize: MacaronFont.size.sm,
              fontWeight: isActive ? 600 : 400,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
          >
            <span>{categoryEmoji[cat]}</span>
            {WordCategoryLabels[cat]}
          </button>
        );
      })}
    </div>
  );
}
