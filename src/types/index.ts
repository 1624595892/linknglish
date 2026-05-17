// ========================
// Linknglish — Core Type Definitions
// ========================

/** SM-2 improved algorithm review state */
export interface WordReviewState {
  interval: number; // days until next review
  repetition: number; // times successfully recalled
  efactor: number; // easiness factor (minimum 1.3)
  nextReviewDate: string; // ISO date string
  correctStreak: number; // consecutive correct answers
}

/** A vocabulary entry in the word bank */
export interface VocabWord {
  id: string;
  word: string;
  phonetic: string;
  partOfSpeech: string;
  definition: string;
  exampleSentence: string;
  category: WordCategory;
  difficulty: 1 | 2 | 3 | 4 | 5;
  reviewState: WordReviewState;
  /** Count of times answered incorrectly */
  wrongCount: number;
  /** When this word was last wrong, for monthly test aggregation */
  lastWrongDate: string | null;
}

export type WordCategory =
  | 'daily-life'
  | 'advanced-writing'
  | 'academic'
  | 'memes-slang';

export const WordCategoryLabels: Record<WordCategory, string> = {
  'daily-life': 'Daily Life',
  'advanced-writing': 'Advanced Writing',
  academic: 'Academic',
  'memes-slang': 'Memes & Slang',
};

/** A turn in the situational conversation */
export interface DialogueTurn {
  id: string;
  role: 'user' | 'ai';
  text: string;
  /** Word-level tokenization for click-to-define */
  tokens: DialogueToken[];
}

export interface DialogueToken {
  word: string;
  index: number;
  /** If this token has a definition (vocab word or complex word) */
  definition?: string;
}

/** A conversation scenario */
export interface Scenario {
  id: string;
  title: string;
  description: string;
  category: 'daily' | 'workplace' | 'academic';
  turns: DialogueTurn[];
}

/** Reading/Audio text source mode */
export type TextSourceMode =
  | 'ai-contextual' // AI-generated短文 embedding 10 review words
  | 'news' // real news snippets
  | 'literature' // classic literature excerpts
  | 'cultural'; // pop lyrics, cultural stories

export const TextSourceLabels: Record<TextSourceMode, string> = {
  'ai-contextual': 'AI Contextual',
  news: 'News & Curiosities',
  literature: 'Literary Classics',
  cultural: 'Cultural Salon',
};

/** A reading passage with embedded vocabulary annotations */
export interface ReadingPassage {
  id: string;
  title: string;
  source: TextSourceMode;
  author?: string;
  /** Full text with marked-up words */
  paragraphs: ReadingParagraph[];
  /** Words in this passage that have definitions */
  annotatedWords: AnnotatedWord[];
}

export interface ReadingParagraph {
  id: string;
  sentences: ReadingSentence[];
}

export interface ReadingSentence {
  id: string;
  tokens: AnnotatedToken[];
}

export interface AnnotatedToken {
  word: string;
  /** Whether this token is a "new word" to learn — gets lilac background */
  isVocab: boolean;
  /** Definition shown on click in peach popover */
  definition?: string;
  /** Character start index in paragraph (for TTS sync) */
  charStart: number;
  charEnd: number;
}

export interface AnnotatedWord {
  word: string;
  definition: string;
  phonetic: string;
}

/** TTS playback state */
export type PlaybackSpeed = 1.0 | 1.25 | 1.5;
export type PlaybackState = 'idle' | 'playing' | 'paused';

export interface TTSState {
  playbackState: PlaybackState;
  speed: PlaybackSpeed;
  currentCharIndex: number;
  duration: number;
  currentTime: number;
}

/** Daily check-in record */
export interface CheckInRecord {
  date: string; // ISO date
  listeningMinutes: number;
  readingCount: number;
  wordsLearned: number;
  completed: boolean;
}

/** A question in the monthly test */
export interface TestQuestion {
  id: string;
  type: 'spelling' | 'cloze';
  /** The word being tested */
  targetWord: string;
  /** Audio URL or text prompt */
  prompt: string;
  correctAnswer: string;
  /** Context sentence for cloze questions */
  contextSentence?: string;
  /** Options for multiple choice (optional — blank means type-in) */
  options?: string[];
}

export interface MonthlyTest {
  id: string;
  month: string; // YYYY-MM
  questions: TestQuestion[];
  completed: boolean;
  score?: number;
}

/** App-level navigation */
export type AppTab = 'vocabulary' | 'speaking' | 'reading' | 'profile';

/** LLM prompt configuration */
export interface PromptConfig {
  model: string;
  temperature: number;
  maxTokens: number;
}
