// ========================
// Web Speech API TTS Controller
// REAL audio via speechSynthesis.speak() + word-level highlight sync
// ========================

import type { PlaybackSpeed, PlaybackState, ReadingSentence } from '../types';

export interface TTSWordEvent {
  charIndex: number;
  word: string;
}

export type TTSWordCallback = (event: TTSWordEvent) => void;

/**
 * Estimate total duration of text in milliseconds.
 * ~150 words/min at 1x speed.
 */
function estimateDuration(text: string, speed: PlaybackSpeed): number {
  const words = text.split(/\s+/).length;
  const baseMs = (words / 150) * 60 * 1000;
  return baseMs / speed;
}

export class ControlledTTSEngine {
  private state: PlaybackState = 'idle';
  private speed: PlaybackSpeed = 1.0;
  private wordCallbacks: TTSWordCallback[] = [];
  private abortController: AbortController | null = null;
  private highlightTimer: ReturnType<typeof setInterval> | null = null;
  private charOffset = 0;

  /** Full text concatenated from all sentences for TTS */
  private fullText = '';
  /** Flattened tokens with global char offsets */
  private allTokens: { word: string; charStart: number; charEnd: number }[] = [];
  /** Total estimated duration in ms */
  private totalDuration = 0;
  /** When playback started (for progress) */
  private startTime = 0;
  /** Accumulated elapsed when paused */
  private accumulatedTime = 0;

  onWord(cb: TTSWordCallback): () => void {
    this.wordCallbacks.push(cb);
    return () => {
      this.wordCallbacks = this.wordCallbacks.filter((c) => c !== cb);
    };
  }

  private emitWord(charIndex: number, word: string): void {
    for (const cb of this.wordCallbacks) {
      cb({ charIndex, word });
    }
  }

  getState(): PlaybackState {
    return this.state;
  }

  getSpeed(): PlaybackSpeed {
    return this.speed;
  }

  getCurrentTime(): number {
    if (this.state === 'idle') return 0;
    if (this.state === 'paused') return this.accumulatedTime;
    return this.accumulatedTime + (Date.now() - this.startTime) * this.speed;
  }

  getDuration(): number {
    return this.totalDuration;
  }

  setSpeed(speed: PlaybackSpeed): void {
    this.speed = speed;
  }

  /**
   * Speak sentences with REAL audio via speechSynthesis.speak(),
   * PLUS word-level highlight events via time estimation.
   */
  async speakSentences(
    sentences: ReadingSentence[],
    speed: PlaybackSpeed = 1.0
  ): Promise<void> {
    this.speed = speed;
    this.charOffset = 0;
    this.abortController = new AbortController();
    const signal = this.abortController.signal;

    // Build full text and token list with char offsets
    const parts: string[] = [];
    this.allTokens = [];
    let charPos = 0;

    for (const sentence of sentences) {
      const sentenceText = sentence.tokens.map((t) => t.word).join(' ');
      parts.push(sentenceText);
      for (const token of sentence.tokens) {
        this.allTokens.push({
          word: token.word,
          charStart: charPos,
          charEnd: charPos + token.word.length,
        });
        charPos += token.word.length + 1; // +1 for space
      }
      charPos += 1; // sentence gap
    }

    this.fullText = parts.join(' ');
    this.totalDuration = estimateDuration(this.fullText, speed);

    if (!this.fullText.trim()) {
      this.state = 'idle';
      return;
    }

    this.state = 'playing';
    this.accumulatedTime = 0;

    // Start the highlight timer that fires word events at estimated times
    this.startHighlightTimer(signal);

    // Speak the full text with real TTS
    try {
      await this.speakWithSynthesis(this.fullText, signal);
    } finally {
      this.stopHighlightTimer();
      if (!signal.aborted) {
        this.state = 'idle';
        this.charOffset = 0;
        this.emitWord(-1, '');
      }
    }
  }

  /**
   * Start a timer that fires word highlight events based on
   * estimated timing. Runs in parallel with actual TTS audio.
   */
  private startHighlightTimer(signal: AbortSignal): void {
    this.stopHighlightTimer();
    this.startTime = Date.now();

    this.highlightTimer = setInterval(() => {
      if (signal.aborted) {
        this.stopHighlightTimer();
        return;
      }

      if (this.state !== 'playing') return;

      const elapsed = this.getCurrentTime();
      const progressRatio = this.totalDuration > 0
        ? elapsed / this.totalDuration
        : 0;

      // Find which word should be highlighted at this point in time
      const estimatedCharIndex = Math.floor(progressRatio * (this.fullText.length || 1));

      // Find the closest token
      let bestToken = this.allTokens[0];
      let bestDist = Infinity;
      for (const t of this.allTokens) {
        const dist = Math.abs(t.charStart - estimatedCharIndex);
        if (dist < bestDist) {
          bestDist = dist;
          bestToken = t;
        }
      }

      if (bestToken) {
        this.emitWord(bestToken.charStart + Math.floor((bestToken.charEnd - bestToken.charStart) / 2), bestToken.word);
      }
    }, 80); // ~12 fps highlight updates
  }

  private stopHighlightTimer(): void {
    if (this.highlightTimer !== null) {
      clearInterval(this.highlightTimer);
      this.highlightTimer = null;
    }
  }

  /**
   * Speak text using the actual SpeechSynthesis API.
   */
  private speakWithSynthesis(text: string, signal: AbortSignal): Promise<void> {
    return new Promise((resolve) => {
      // Load voices if needed
      const voices = speechSynthesis.getVoices();

      const doSpeak = () => {
        if (signal.aborted) {
          resolve();
          return;
        }

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = this.speed;
        utterance.lang = 'en-US';

        const voice = this.selectVoice(speechSynthesis.getVoices());
        if (voice) utterance.voice = voice;

        utterance.onend = () => resolve();
        utterance.onerror = () => resolve();

        // Handle abort
        const onAbort = () => {
          speechSynthesis.cancel();
          resolve();
        };
        signal.addEventListener('abort', onAbort, { once: true });

        speechSynthesis.speak(utterance);
      };

      if (voices.length === 0) {
        // Chrome loads voices async
        speechSynthesis.onvoiceschanged = () => {
          speechSynthesis.onvoiceschanged = null;
          doSpeak();
        };
      } else {
        doSpeak();
      }
    });
  }

  pause(): void {
    if (this.state === 'playing') {
      speechSynthesis.pause();
      this.accumulatedTime += (Date.now() - this.startTime) * this.speed;
      this.state = 'paused';
    }
  }

  resume(): void {
    if (this.state === 'paused') {
      speechSynthesis.resume();
      this.startTime = Date.now();
      this.state = 'playing';
    }
  }

  stop(): void {
    speechSynthesis.cancel();
    this.abortController?.abort();
    this.stopHighlightTimer();
    this.state = 'idle';
    this.charOffset = 0;
    this.accumulatedTime = 0;
    this.emitWord(-1, '');
  }

  private selectVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
    const preferred = voices.find(
      (v) =>
        v.lang.startsWith('en') &&
        (v.name.includes('Google') ||
          v.name.includes('Samantha') ||
          v.name.includes('Daniel') ||
          v.name.includes('Microsoft') ||
          v.name.includes('Karen') ||
          v.name.includes('Moira'))
    );
    return preferred || voices.find((v) => v.lang.startsWith('en')) || voices[0] || null;
  }

  dispose(): void {
    this.stop();
    this.wordCallbacks = [];
  }
}

export function createTTSEngine(): ControlledTTSEngine {
  return new ControlledTTSEngine();
}
