// ========================
// Daily Task List — listening, reading, vocabulary
// with checkable progress items
// ========================

import { useState } from 'react';
import { MacaronColors, MacaronRadius, MacaronFont } from '../../constants/theme';

interface Task {
  id: string;
  label: string;
  target: number;
  unit: string;
  progress: number;
}

export function DailyTasks() {
  const [tasks, setTasks] = useState<Task[]>([
    { id: 'listening', label: 'Listening Time', target: 20, unit: 'min', progress: 12 },
    { id: 'reading', label: 'Articles Read', target: 2, unit: 'articles', progress: 1 },
    { id: 'vocabulary', label: 'Words Learned', target: 20, unit: 'words', progress: 15 },
  ]);

  const increment = (id: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, progress: Math.min(t.progress + 1, t.target) } : t
      )
    );
  };

  const allComplete = tasks.every((t) => t.progress >= t.target);
  const totalProgress = tasks.reduce((sum, t) => sum + Math.min(t.progress / t.target, 1), 0);
  const overallPercent = Math.round((totalProgress / tasks.length) * 100);

  return (
    <div
      style={{
        background: MacaronColors.white,
        borderRadius: MacaronRadius.lg,
        padding: '24px',
        border: `1px solid ${MacaronColors.border}`,
      }}
    >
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
          Today's Tasks
        </h3>
        <span
          style={{
            fontFamily: MacaronFont.sans,
            fontSize: MacaronFont.size.sm,
            color: MacaronColors.textSecondary,
            background: allComplete ? MacaronColors.skyBlue : MacaronColors.lilac,
            padding: '4px 12px',
            borderRadius: MacaronRadius.full,
          }}
        >
          {overallPercent}%
        </span>
      </div>

      {/* Overall progress */}
      <div
        style={{
          height: '6px',
          background: MacaronColors.border,
          borderRadius: '3px',
          overflow: 'hidden',
          marginBottom: '20px',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${overallPercent}%`,
            background: allComplete ? MacaronColors.skyBlue : MacaronColors.lilac,
            borderRadius: '3px',
            transition: 'width 0.5s ease',
          }}
        />
      </div>

      {/* Individual tasks */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {tasks.map((task) => {
          const pct = Math.round((task.progress / task.target) * 100);
          const done = task.progress >= task.target;

          return (
            <div key={task.id}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '4px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span
                    style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      background: done ? MacaronColors.skyBlue : 'transparent',
                      border: `2px solid ${done ? MacaronColors.skyBlue : MacaronColors.border}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '12px',
                      color: MacaronColors.text,
                    }}
                  >
                    {done ? '✓' : ''}
                  </span>
                  <span
                    style={{
                      fontFamily: MacaronFont.sans,
                      fontSize: MacaronFont.size.sm,
                      color: MacaronColors.text,
                      textDecoration: done ? 'line-through' : 'none',
                    }}
                  >
                    {task.label}
                  </span>
                </div>
                <span
                  style={{
                    fontFamily: MacaronFont.sans,
                    fontSize: MacaronFont.size.xs,
                    color: MacaronColors.textSecondary,
                  }}
                >
                  {task.progress}/{task.target} {task.unit}
                </span>
              </div>
              <div
                style={{
                  height: '4px',
                  background: MacaronColors.border,
                  borderRadius: '2px',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${pct}%`,
                    background: done ? MacaronColors.skyBlue : MacaronColors.lilac,
                    borderRadius: '2px',
                    transition: 'width 0.5s ease',
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick add buttons */}
      <div style={{ marginTop: '16px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {tasks.map((task) =>
          task.progress < task.target ? (
            <button
              key={task.id}
              onClick={() => increment(task.id)}
              style={{
                padding: '6px 12px',
                border: `1px solid ${MacaronColors.border}`,
                borderRadius: MacaronRadius.full,
                background: 'transparent',
                color: MacaronColors.text,
                fontFamily: MacaronFont.sans,
                fontSize: MacaronFont.size.xs,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
            >
              +1 {task.unit.replace(/s$/, '')}
            </button>
          ) : null
        )}
      </div>
    </div>
  );
}
