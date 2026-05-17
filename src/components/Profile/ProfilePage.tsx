// ========================
// Profile / Progress Page — hosts gamification components
// ========================

import { useState } from 'react';
import { CheckInCalendar } from '../Gamification/CheckInCalendar';
import { DailyTasks } from '../Gamification/DailyTasks';
import { MonthlyTest } from '../Gamification/MonthlyTest';
import { useAppStore } from '../../store/useAppStore';
import { MacaronColors, MacaronFont, MacaronRadius } from '../../constants/theme';

type ProfileSection = 'checkin' | 'monthly-test';

export function ProfilePage() {
  const [section, setSection] = useState<ProfileSection>('checkin');
  const { words } = useAppStore();

  const totalWords = words.length;
  const mastered = words.filter((w) => w.reviewState.correctStreak >= 3).length;
  const wrongCount = words.filter((w) => w.wrongCount > 0).length;

  return (
    <div
      style={{
        maxWidth: '640px',
        margin: '0 auto',
        padding: '32px 20px',
      }}
    >
      <h1
        style={{
          fontFamily: MacaronFont.sans,
          fontSize: MacaronFont.size['3xl'],
          fontWeight: 700,
          color: MacaronColors.text,
          margin: '0 0 8px 0',
        }}
      >
        Your Progress
      </h1>
      <p
        style={{
          fontFamily: MacaronFont.sans,
          fontSize: MacaronFont.size.sm,
          color: MacaronColors.textSecondary,
          margin: '0 0 24px 0',
        }}
      >
        Track your learning journey and monthly milestones.
      </p>

      {/* Quick Stats */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '12px',
          marginBottom: '24px',
        }}
      >
        <StatCard label="Words Learned" value={totalWords} color={MacaronColors.lilac} />
        <StatCard label="Mastered" value={mastered} color={MacaronColors.skyBlue} />
        <StatCard label="Needs Review" value={wrongCount} color={MacaronColors.peach} />
      </div>

      {/* Section Toggle */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
        <button
          onClick={() => setSection('checkin')}
          style={{
            padding: '10px 20px',
            borderRadius: MacaronRadius.full,
            border: section === 'checkin' ? 'none' : `1px solid ${MacaronColors.border}`,
            background: section === 'checkin' ? MacaronColors.lilac : 'transparent',
            color: MacaronColors.text,
            fontFamily: MacaronFont.sans,
            fontWeight: section === 'checkin' ? 600 : 400,
            cursor: 'pointer',
            fontSize: MacaronFont.size.sm,
            transition: 'all 0.2s ease',
          }}
        >
          Daily Check-In
        </button>
        <button
          onClick={() => setSection('monthly-test')}
          style={{
            padding: '10px 20px',
            borderRadius: MacaronRadius.full,
            border: section === 'monthly-test' ? 'none' : `1px solid ${MacaronColors.border}`,
            background: section === 'monthly-test' ? MacaronColors.lilac : 'transparent',
            color: MacaronColors.text,
            fontFamily: MacaronFont.sans,
            fontWeight: section === 'monthly-test' ? 600 : 400,
            cursor: 'pointer',
            fontSize: MacaronFont.size.sm,
            transition: 'all 0.2s ease',
          }}
        >
          Monthly Test
        </button>
      </div>

      {/* Content */}
      {section === 'checkin' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <DailyTasks />
          <CheckInCalendar />
        </div>
      ) : (
        <MonthlyTest />
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div
      style={{
        background: MacaronColors.white,
        borderRadius: MacaronRadius.md,
        padding: '16px',
        textAlign: 'center',
        border: `1px solid ${MacaronColors.border}`,
      }}
    >
      <div
        style={{
          fontFamily: MacaronFont.sans,
          fontSize: MacaronFont.size['2xl'],
          fontWeight: 700,
          color,
        }}
      >
        {value}
      </div>
      <div
        style={{
          fontFamily: MacaronFont.sans,
          fontSize: MacaronFont.size.xs,
          color: MacaronColors.textSecondary,
          marginTop: '4px',
        }}
      >
        {label}
      </div>
    </div>
  );
}
