// ========================
// Daily Check-In Calendar — Macaron Style
// Sky-blue calendar with visual streaks
// ========================

import { useMemo } from 'react';
import { MacaronColors, MacaronRadius, MacaronFont } from '../../constants/theme';
import { useAppStore } from '../../store/useAppStore';

export function CheckInCalendar() {
  const { checkIns, addCheckIn, getTodayCheckIn } = useAppStore();
  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];
  const todayRecord = getTodayCheckIn();

  // Generate current month's days
  const monthDays = useMemo(() => {
    const year = today.getFullYear();
    const month = today.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const days: (number | null)[] = [];
    // Pad start with nulls for proper alignment
    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }
    for (let d = 1; d <= daysInMonth; d++) {
      days.push(d);
    }
    return days;
  }, [today]);

  const monthLabel = today.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
  });

  const checkedDates = new Set(checkIns.filter((c) => c.completed).map((c) => c.date));

  // Streak calculation
  const streak = useMemo(() => {
    let count = 0;
    const d = new Date(today);
    while (true) {
      const dateStr = d.toISOString().split('T')[0];
      if (checkedDates.has(dateStr)) {
        count++;
        d.setDate(d.getDate() - 1);
      } else {
        break;
      }
    }
    return count;
  }, [checkedDates, today]);

  const handleCheckIn = () => {
    addCheckIn({
      date: todayStr,
      listeningMinutes: todayRecord ? todayRecord.listeningMinutes + 1 : 0,
      readingCount: todayRecord ? todayRecord.readingCount : 0,
      wordsLearned: todayRecord ? todayRecord.wordsLearned : 0,
      completed: true,
    });
  };

  return (
    <div
      style={{
        background: MacaronColors.white,
        borderRadius: MacaronRadius.lg,
        padding: '24px',
        border: `1px solid ${MacaronColors.border}`,
      }}
    >
      {/* Month header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px',
        }}
      >
        <h3
          style={{
            fontFamily: MacaronFont.sans,
            fontSize: MacaronFont.size.lg,
            fontWeight: 600,
            color: MacaronColors.text,
            margin: 0,
          }}
        >
          {monthLabel}
        </h3>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <span
            style={{
              fontFamily: MacaronFont.sans,
              fontSize: MacaronFont.size.sm,
              color: MacaronColors.textSecondary,
            }}
          >
            Streak
          </span>
          <span
            style={{
              fontFamily: MacaronFont.sans,
              fontSize: MacaronFont.size.xl,
              fontWeight: 700,
              color: MacaronColors.text,
              background: MacaronColors.skyBlue,
              padding: '4px 12px',
              borderRadius: MacaronRadius.full,
            }}
          >
            {streak} days
          </span>
        </div>
      </div>

      {/* Day-of-week headers */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: '4px',
          marginBottom: '8px',
        }}
      >
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
          <div
            key={d}
            style={{
              textAlign: 'center',
              fontFamily: MacaronFont.sans,
              fontSize: MacaronFont.size.xs,
              color: MacaronColors.textSecondary,
              padding: '4px 0',
            }}
          >
            {d}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: '4px',
        }}
      >
        {monthDays.map((day, i) => {
          if (day === null) {
            return <div key={`empty-${i}`} />;
          }
          const dateStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const isChecked = checkedDates.has(dateStr);
          const isToday = day === today.getDate();

          return (
            <div
              key={day}
              style={{
                textAlign: 'center',
                padding: '8px 4px',
                borderRadius: MacaronRadius.sm,
                background: isChecked
                  ? MacaronColors.skyBlue
                  : isToday
                  ? MacaronColors.lilac
                  : 'transparent',
                fontFamily: MacaronFont.sans,
                fontSize: MacaronFont.size.sm,
                fontWeight: isToday ? 700 : 400,
                color: MacaronColors.text,
                border: isToday && !isChecked
                  ? `2px solid ${MacaronColors.lilac}`
                  : '2px solid transparent',
              }}
            >
              {day}
            </div>
          );
        })}
      </div>

      {/* Check-In Button */}
      <div style={{ marginTop: '20px', textAlign: 'center' }}>
        {todayRecord?.completed ? (
          <div
            style={{
              padding: '12px 24px',
              background: MacaronColors.skyBlue,
              borderRadius: MacaronRadius.full,
              fontFamily: MacaronFont.sans,
              fontSize: MacaronFont.size.base,
              color: MacaronColors.text,
              fontWeight: 600,
              display: 'inline-block',
            }}
          >
            Checked In Today
          </div>
        ) : (
          <button
            onClick={handleCheckIn}
            style={{
              padding: '12px 32px',
              border: 'none',
              borderRadius: MacaronRadius.full,
              background: MacaronColors.lilac,
              color: MacaronColors.text,
              fontFamily: MacaronFont.sans,
              fontSize: MacaronFont.size.base,
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
          >
            Check In Today
          </button>
        )}
      </div>
    </div>
  );
}
