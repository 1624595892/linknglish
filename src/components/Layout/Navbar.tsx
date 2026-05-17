import { MacaronColors, MacaronFont, MacaronRadius } from '../../constants/theme';
import type { AppTab } from '../../types';

interface NavbarProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
}

const tabs: { id: AppTab; label: string; icon: string }[] = [
  { id: 'vocabulary', label: 'Vocabulary', icon: '📖' },
  { id: 'speaking', label: 'Speaking', icon: '💬' },
  { id: 'reading', label: 'Reading', icon: '🎧' },
  { id: 'profile', label: 'Progress', icon: '🌟' },
];

export function Navbar({ activeTab, onTabChange }: NavbarProps) {
  return (
    <nav
      style={{
        display: 'flex',
        justifyContent: 'center',
        gap: '4px',
        padding: '12px 20px',
        background: MacaronColors.white,
        borderBottom: `1px solid ${MacaronColors.border}`,
        position: 'sticky',
        top: 0,
        zIndex: 100,
        backdropFilter: 'blur(10px)',
      }}
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '10px 20px',
              border: 'none',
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
            <span style={{ fontSize: '16px' }}>{tab.icon}</span>
            {tab.label}
          </button>
        );
      })}
    </nav>
  );
}
