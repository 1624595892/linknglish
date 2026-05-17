// ========================
// Macaron Color System
// ========================

export const MacaronColors = {
  /** Main background — creamy white */
  cream: '#FFFDD0',
  /** Cards, active states — lilac purple */
  lilac: '#E8D7F1',
  /** Success, correct answers — sky blue */
  skyBlue: '#D4F0F7',
  /** Errors, highlights, popovers, read-along highlight — peach orange */
  peach: '#FFDCD2',
  /** Primary text — deep gray-blue */
  text: '#3A4750',
  /** Secondary text — lighter gray-blue */
  textSecondary: '#6B7B8D',
  /** Border subtle */
  border: '#E8E0D8',
  /** White */
  white: '#FFFFFF',
  /** Shadow */
  shadow: 'rgba(58, 71, 80, 0.08)',
} as const;

export const MacaronShadows = {
  card: `0 2px 16px ${MacaronColors.shadow}`,
  popover: `0 4px 24px rgba(58, 71, 80, 0.12)`,
  button: `0 1px 4px rgba(58, 71, 80, 0.06)`,
} as const;

export const MacaronRadius = {
  sm: '8px',
  md: '12px',
  lg: '16px',
  xl: '24px',
  full: '9999px',
} as const;

export const MacaronSpacing = {
  xs: '4px',
  sm: '8px',
  md: '16px',
  lg: '24px',
  xl: '32px',
  '2xl': '48px',
  '3xl': '64px',
} as const;

export const MacaronFont = {
  sans: "'Inter', 'SF Pro Display', -apple-system, BlinkMacSystemFont, sans-serif",
  mono: "'JetBrains Mono', 'Fira Code', monospace",
  size: {
    xs: '0.75rem',
    sm: '0.875rem',
    base: '1rem',
    lg: '1.125rem',
    xl: '1.25rem',
    '2xl': '1.5rem',
    '3xl': '2rem',
    '4xl': '2.5rem',
  },
} as const;
