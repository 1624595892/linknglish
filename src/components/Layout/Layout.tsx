import type { ReactNode } from 'react';
import { Navbar } from './Navbar';
import { useAppStore } from '../../store/useAppStore';
import { MacaronColors, MacaronFont } from '../../constants/theme';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { activeTab, setActiveTab } = useAppStore();

  return (
    <div
      style={{
        minHeight: '100vh',
        background: MacaronColors.cream,
        fontFamily: MacaronFont.sans,
        color: MacaronColors.text,
      }}
    >
      <Navbar activeTab={activeTab} onTabChange={setActiveTab} />
      <main style={{ minHeight: 'calc(100vh - 60px)' }}>{children}</main>
    </div>
  );
}
