import type { CSSProperties, ReactNode } from 'react';
import { MacaronColors, MacaronShadows, MacaronRadius } from '../../constants/theme';

interface CardProps {
  children: ReactNode;
  style?: CSSProperties;
  className?: string;
  onClick?: () => void;
  /** Use lilac background for active/selected cards */
  active?: boolean;
  /** Use sky blue for success state */
  success?: boolean;
}

export function Card({ children, style, className, onClick, active, success }: CardProps) {
  const bg = success
    ? MacaronColors.skyBlue
    : active
    ? MacaronColors.lilac
    : MacaronColors.white;

  return (
    <div
      onClick={onClick}
      className={className}
      style={{
        background: bg,
        borderRadius: MacaronRadius.lg,
        boxShadow: MacaronShadows.card,
        padding: '20px',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'all 0.3s ease',
        border: `1px solid ${MacaronColors.border}`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}
