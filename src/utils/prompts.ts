// ========================
// LLM Prompt Generation Functions
// for AI-assisted features across all 3 modules
// ========================

import type { VocabWord, PromptConfig } from '../types';

const defaultConfig: PromptConfig = {
  model: 'claude-sonnet-4-6',
  temperature: 0.7,
  maxTokens: 1024,
};

// ─── Module 1: Vocabulary Hub Prompts ──────────────────

/**
 * Generate a mnemonic or etymology story for a word.
 */
export function buildMnemonicPrompt(word: VocabWord): string {
  return `You are a witty English teacher who loves cool etymology and pop culture.

Explain the word "${word.word}" (${word.partOfSpeech}) in a MAXIMUM of 40 words. Include:
1. A short, funny, or vivid memory hook (mnemonic)
2. Its vibe/emotional tone (e.g. "sounds fancy but is actually casual")
3. One ultra-authentic example sentence that a native speaker would actually say

Format:
**Hook:** [memory trick]
**Vibe:** [tone]
**Example:** [one natural sentence]

Keep it casual and fun — no textbook English.`;
}

/**
 * Generate 3 example sentences at increasing difficulty for a word.
 */
export function buildExampleSentencesPrompt(word: VocabWord): string {
  return `Create 3 example sentences for the word "${word.word}" (${word.definition}).

Level 1 — Simple daily-life usage
Level 2 — Workplace or semi-formal setting
Level 3 — Academic or literary context

Output as JSON array: [{"level": 1, "sentence": "..."}, ...]`;
}

// ─── Module 2: Speaking Theater Prompts ──────────────────

/**
 * Generate a situational dialogue script for speaking practice.
 */
export function buildDialoguePrompt(
  scenario: {
    category: 'daily' | 'workplace' | 'academic';
    topic?: string;
    userLevel?: 'beginner' | 'intermediate' | 'advanced';
  },
  /** Optional: inject specific vocab for the user to practice */
  targetWords?: string[]
): string {
  const levelGuide =
    scenario.userLevel === 'beginner'
      ? 'Use simple vocabulary and short sentences. Keep each line under 10 words.'
      : scenario.userLevel === 'advanced'
      ? 'Use rich vocabulary, idioms, and natural native-speaker phrasing.'
      : 'Use everyday conversational English with occasional idioms.';

  const wordHint = targetWords?.length
    ? `\nNaturally weave these words into the User's lines: ${targetWords.join(', ')}`
    : '';

  const topic = scenario.topic || 'everyday small talk';

  return `You are a friendly, witty conversation partner. Create a natural 8-turn dialogue (4 turns each: User and AI) for English speaking practice.

Scenario: ${scenario.category === 'daily' ? 'Casual daily life' : scenario.category === 'workplace' ? 'Workplace/professional' : 'Academic/scholarly'} — Topic: ${topic}
${levelGuide}${wordHint}

Output as JSON:
{
  "title": "short scene title",
  "turns": [
    {"role": "ai", "text": "..."},
    {"role": "user", "text": "..."},
    ...
  ]
}

Make the dialogue feel like a real conversation — natural, with personality and humor. The AI character should be encouraging and playful.`;
}

// ─── Module 3: Immersion Reading & Audio Prompts ──────────────────

/**
 * AI-generated short passage that embeds 10 words due for review.
 */
export function buildAIPassagePrompt(words: VocabWord[]): string {
  const wordList = words
    .map((w) => `- ${w.word} (${w.partOfSpeech}): ${w.definition}`)
    .join('\n');

  return `You are a creative writer with a dry, slightly absurd sense of humor — think Douglas Adams meets a biology textbook.

Write a ~200-word short English passage that naturally incorporates ALL of the following vocabulary words. The passage should feel organic — NOT like a vocab list with filler.

Words to include:
${wordList}

Guidelines:
- The passage should have a coherent narrative or scene.
- Tone: subtly witty, with vivid imagery. Could be a micro-story, a mock-academic observation, or a surreal everyday moment.
- Bold each target word using **word** markdown.
- After the passage, provide a JSON array of definitions for each bolded word: [{"word": "...", "definition": "...", "phonetic": "..."}]

Output format:
[TITLE]

[Passage with **bolded** target words]

\`\`\`json
[{"word": "...", "definition": "...", "phonetic": "..."}]
\`\`\``;
}

/**
 * Generate a news snippet for reading practice (simulated).
 */
export function buildNewsPassagePrompt(category?: string): string {
  const cat = category || 'quirky science or tech news';
  return `You are a science/tech journalist for a publication like The Atlantic or Wired.

Write a 150-200 word news snippet about a fascinating recent development in ${cat}. Make it engaging and slightly witty — the kind of thing someone reads and immediately wants to tell a friend about.

The passage should be suitable for an intermediate/advanced English learner. Include 3-5 moderately challenging words (but keep the overall flow natural).

Output format:
[TITLE]

[Passage]

\`\`\`json
[{"word": "difficult_word", "definition": "concise definition", "phonetic": "..."}]
\`\`\``;
}

/**
 * Generate a literature excerpt with annotations (simulated).
 */
export function buildLiteraturePrompt(work?: string): string {
  const source = work || 'a classic 19th or early 20th century English novel';
  return `Select a beautiful, vivid descriptive passage (80-150 words) from ${source} — ideally a passage rich in sensory detail: descriptions of a setting, a character's expression, weather, atmosphere, or a poignant moment.

Provide the passage as-is, untranslated. After the passage, annotate 5-8 words that might be challenging for a modern English learner.

Output format:
[WORK TITLE] — [AUTHOR]

[Original passage]

\`\`\`json
[{"word": "archaic_or_difficult_word", "definition": "plain modern English definition", "phonetic": "pronunciation guide"}]
\`\`\``;
}

/**
 * Generate cultural salon content (pop lyrics, cultural stories).
 */
export function buildCulturalSalonPrompt(topic?: string): string {
  const theme = topic || 'an interesting cultural phenomenon';
  return `Write a 150-200 word engaging cultural piece about ${theme}. This could be about:
- Lyrics from a famous English song and what makes them linguistically interesting
- A quirky cultural tradition from an English-speaking country
- A modern cultural mashup (e.g., traditional herb shops making espresso blends)
- An indie artist's lyrical style and wordplay

Make it warm, curious, and conversational — like a great podcast segment. Include 3-5 vocabulary annotations.

Output format:
[TITLE]

[Passage]

\`\`\`json
[{"word": "notable_word", "definition": "concise definition", "phonetic": "..."}]
\`\`\``;
}

// ─── Monthly Test Generation ────────────────────────────

/**
 * Generate a personalized monthly test from wrong words and reading history.
 */
export function buildMonthlyTestPrompt(params: {
  wrongWords: { word: string; definition: string }[];
  wrongPatterns: string;
  readingExcerpts: string[];
}): string {
  const wordsList = params.wrongWords
    .map((w) => `${w.word}: ${w.definition}`)
    .join('\n');

  const excerpts = params.readingExcerpts
    .map((e, i) => `Excerpt ${i + 1}: "${e}"`)
    .join('\n');

  return `Create a personalized English monthly test. The student has been struggling with these words:
${wordsList}

Common mistake patterns: ${params.wrongPatterns}

Passages they've read this month (use as source material for cloze questions):
${excerpts}

Create a test with:
- 5 spelling questions (give the word's definition and first letter as hints; student types the spelling)
- 5 cloze (fill-in-the-blank) questions using sentences adapted from the reading excerpts above

Output as JSON:
{
  "questions": [
    {"type": "spelling", "targetWord": "...", "prompt": "...", "correctAnswer": "...", "options": ["...", "...", "...", "..."]},
    {"type": "cloze", "targetWord": "...", "prompt": "...", "contextSentence": "The ___ was ...", "correctAnswer": "...", "options": ["...", "...", "...", "..."]}
  ]
}`;
}

export { defaultConfig };
