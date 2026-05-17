// ========================
// React Hook — TTS with Highlight Tracking
// ========================

import { useRef, useState, useCallback, useEffect } from 'react';
import { ControlledTTSEngine, createTTSEngine } from '../utils/tts';
import type { PlaybackSpeed, PlaybackState, ReadingSentence } from '../types';

interface UseTTSReturn {
  playbackState: PlaybackState;
  speed: PlaybackSpeed;
  currentCharIndex: number;
  currentWord: string;
  currentTime: number;
  duration: number;
  setSpeed: (speed: PlaybackSpeed) => void;
  play: (sentences: ReadingSentence[]) => Promise<void>;
  pause: () => void;
  resume: () => void;
  stop: () => void;
}

export function useTTS(): UseTTSReturn {
  const engineRef = useRef<ControlledTTSEngine | null>(null);
  const [playbackState, setPlaybackState] = useState<PlaybackState>('idle');
  const [speed, setSpeedState] = useState<PlaybackSpeed>(1.0);
  const [currentCharIndex, setCurrentCharIndex] = useState(-1);
  const [currentWord, setCurrentWord] = useState('');
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const engine = createTTSEngine();
    engineRef.current = engine;

    const unsub = engine.onWord(({ charIndex, word }) => {
      setCurrentCharIndex(charIndex);
      setCurrentWord(word);
    });

    return () => {
      unsub();
      engine.dispose();
    };
  }, []);

  // Poll for real-time state (currentTime changes during playback)
  useEffect(() => {
    const interval = setInterval(() => {
      const engine = engineRef.current;
      if (!engine) return;

      const state = engine.getState();
      setPlaybackState(state);

      if (state === 'playing') {
        setCurrentTime(engine.getCurrentTime());
        setDuration(engine.getDuration());
      }

      if (state === 'idle') {
        setCurrentCharIndex(-1);
        setCurrentWord('');
        setCurrentTime(0);
      }
    }, 100);
    return () => clearInterval(interval);
  }, []);

  const setSpeed = useCallback((newSpeed: PlaybackSpeed) => {
    setSpeedState(newSpeed);
    engineRef.current?.setSpeed(newSpeed);
  }, []);

  const play = useCallback(async (sentences: ReadingSentence[]) => {
    const engine = engineRef.current;
    if (!engine) return;
    setPlaybackState('playing');
    setCurrentCharIndex(-1);
    setCurrentWord('');
    setCurrentTime(0);
    await engine.speakSentences(sentences, speed);
    setPlaybackState('idle');
    setCurrentCharIndex(-1);
    setCurrentWord('');
    setCurrentTime(0);
  }, [speed]);

  const pauseFn = useCallback(() => {
    engineRef.current?.pause();
  }, []);

  const resumeFn = useCallback(() => {
    engineRef.current?.resume();
  }, []);

  const stop = useCallback(() => {
    engineRef.current?.stop();
    setCurrentTime(0);
    setCurrentCharIndex(-1);
    setCurrentWord('');
  }, []);

  return {
    playbackState,
    speed,
    currentCharIndex,
    currentWord,
    currentTime,
    duration,
    setSpeed,
    play,
    pause: pauseFn,
    resume: resumeFn,
    stop,
  };
}
