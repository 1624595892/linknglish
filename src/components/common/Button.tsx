import type { CSSProperties, ReactNode } from 'react';
import { MacaronColors, MacaronShadows, MacaronRadius, MacaronFont } from '../../constants/theme';

interface ButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'success';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  style?: CSSProperties;
  fullWidth?: boolean;
}

const variantStyles: Record<string, CSSProperties> = {
  primary: {
    background: MacaronColors.lilac,
    color: MacaronColors.text,
    border: 'none',
  },
  secondary: {
    background: MacaronColors.skyBlue,
    color: MacaronColors.text,
    border: 'none',
  },
  success: {
    background: MacaronColors.skyBlue,
    color: MacaronColors.text,
    border: 'none',
  },
  ghost: {
    background: 'transparent',
    color: MacaronColors.text,
    border: `1px solid ${MacaronColors.border}`,
  },
};

const sizeStyles: Record<string, CSSProperties> = {
  sm: { padding: '6px 14px', fontSize: MacaronFont.size.sm, borderRadius: MacaronRadius.sm },
  md: { padding: '10px 22px', fontSize: MacaronFont.size.base, borderRadius: MacaronRadius.md },
  lg: { padding: '14px 32px', fontSize: MacaronFont.size.lg, borderRadius: MacaronRadius.md },
};

export function Button({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  disabled,
  style,
  fullWidth,
}: ButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        fontFamily: MacaronFont.sans,
        fontWeight: 500,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        boxShadow: MacaronShadows.button,
        transition: 'all 0.2s ease',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        width: fullWidth ? '100%' : undefined,
        ...variantStyles[variant],
        ...sizeStyles[size],
        ...style,
      }}
    >
      {children}
    </button>
  );
}
