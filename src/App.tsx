import { Component } from 'react';
import { Layout } from './components/Layout/Layout';
import { VocabularyHub } from './components/Vocabulary/VocabularyHub';
import { SpeakingTheater } from './components/Speaking/SpeakingTheater';
import { ReadingSalon } from './components/Reading/ReadingSalon';
import { ProfilePage } from './components/Profile/ProfilePage';
import { useAppStore } from './store/useAppStore';
import { MacaronColors, MacaronFont } from './constants/theme';

// Error boundary to catch rendering crashes
class ErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 40, fontFamily: 'monospace', color: '#c00' }}>
          <h2>App Crashed</h2>
          <pre>{this.state.error?.message}</pre>
          <pre>{this.state.error?.stack}</pre>
        </div>
      );
    }
    return this.props.children;
  }
}

function AppContent() {
  const activeTab = useAppStore((s) => s.activeTab);

  return (
    <Layout>
      {activeTab === 'vocabulary' && <VocabularyHub />}
      {activeTab === 'speaking' && <SpeakingTheater />}
      {activeTab === 'reading' && <ReadingSalon />}
      {activeTab === 'profile' && <ProfilePage />}
    </Layout>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
