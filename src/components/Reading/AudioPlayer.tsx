import { MacaronColors, MacaronRadius, MacaronFont } from '../../constants/theme';
import type { PlaybackSpeed, PlaybackState } from '../../types';

interface AudioPlayerProps {
  playbackState: PlaybackState;
  speed: PlaybackSpeed;
  currentTime: number;
  duration: number;
  onPlay: () => void;
  onPause: () => void;
  onStop: () => void;
  onSpeedChange: (speed: PlaybackSpeed) => void;
}

const speeds: PlaybackSpeed[] = [1.0, 1.25, 1.5];

export function AudioPlayer({
  playbackState,
  speed,
  currentTime,
  duration,
  onPlay,
  onPause,
  onStop,
  onSpeedChange,
}: AudioPlayerProps) {
  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;
  const isPlaying = playbackState === 'playing';
  const isPaused = playbackState === 'paused';

  const formatTime = (ms: number) => {
    const secs = Math.floor(ms / 1000);
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div
      style={{
        background: MacaronColors.skyBlue,
        borderRadius: MacaronRadius.lg,
        padding: '12px 20px',
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        fontFamily: MacaronFont.sans,
      }}
    >
      {/* Play/Pause/Stop */}
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        {isPlaying ? (
          <button
            onClick={onPause}
            style={iconBtnStyle}
            title="Pause"
          >
            <PauseIcon />
          </button>
        ) : (
          <button
            onClick={onPlay}
            style={iconBtnStyle}
            title={isPaused ? 'Resume' : 'Play'}
          >
            <PlayIcon />
          </button>
        )}
        <button onClick={onStop} style={iconBtnStyle} title="Stop">
          <StopIcon />
        </button>
      </div>

      {/* Progress bar */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span style={{ fontSize: MacaronFont.size.xs, color: MacaronColors.textSecondary, minWidth: '32px' }}>
          {formatTime(currentTime)}
        </span>
        <div
          style={{
            flex: 1,
            height: '4px',
            background: 'rgba(255,255,255,0.6)',
            borderRadius: '2px',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${progress}%`,
              background: MacaronColors.text,
              borderRadius: '2px',
              transition: 'width 0.1s linear',
            }}
          />
        </div>
        <span style={{ fontSize: MacaronFont.size.xs, color: MacaronColors.textSecondary, minWidth: '32px' }}>
          {formatTime(duration)}
        </span>
      </div>

      {/* Speed selector */}
      <div style={{ display: 'flex', gap: '4px' }}>
        {speeds.map((s) => (
          <button
            key={s}
            onClick={() => onSpeedChange(s)}
            style={{
              ...speedBtnStyle,
              background: s === speed ? MacaronColors.white : 'transparent',
              fontWeight: s === speed ? 600 : 400,
            }}
          >
            {s}x
          </button>
        ))}
      </div>
    </div>
  );
}

const iconBtnStyle: React.CSSProperties = {
  background: 'transparent',
  border: 'none',
  cursor: 'pointer',
  padding: '6px',
  borderRadius: '50%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: MacaronColors.text,
};

const speedBtnStyle: React.CSSProperties = {
  border: 'none',
  cursor: 'pointer',
  padding: '4px 10px',
  borderRadius: MacaronRadius.sm,
  fontSize: MacaronFont.size.sm,
  fontFamily: MacaronFont.sans,
  color: MacaronColors.text,
  transition: 'all 0.2s ease',
};

function PlayIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
    </svg>
  );
}

function StopIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M6 6h12v12H6z" />
    </svg>
  );
}
