// ========================
// Immersion Reading & Audio Salon
// Real TTS audio + text overflow fix + working regenerate button
// ========================

import { useState, useMemo, useCallback } from 'react';
import { AudioPlayer } from './AudioPlayer';
import { HighlightedText } from './HighlightedText';
import { SourceSelector } from './SourceSelector';
import { useTTS } from '../../hooks/useTTS';
import { useAppStore } from '../../store/useAppStore';
import { MacaronColors, MacaronFont } from '../../constants/theme';
import { Button } from '../common/Button';
import type { TextSourceMode, ReadingPassage, ReadingSentence, AnnotatedToken } from '../../types';

// Multiple AI-style passages per source for the "regenerate" feel
const aiPassages = [
  {
    title: 'The Caffeine Dilemma',
    text: 'Dr. Chen felt groggy and decidedly hangry after pulling an all-nighter in the lab. She flicked through her notes on pharmacokinetics, barely absorbing the data. "This is ephemeral motivation," she muttered, then reached for her third espresso. Sometimes the most pragmatic solution to a research impasse is simply more caffeine.',
    vocab: ['groggy', 'hangry', 'pharmacokinetics', 'ephemeral', 'pragmatic'],
  },
  {
    title: 'The Pigeon Paradox',
    text: 'Nobody expected the ubiquitous city pigeon to display such cogent problem-solving skills. In a series of experiments at Kyoto University, pigeons consistently outperformed undergraduate volunteers on basic probability tasks. The researchers were careful not to conflate luck with intelligence, but the dichotomy between "bird brain" insults and actual avian cognition has never been starker.',
    vocab: ['ubiquitous', 'cogent', 'conflate', 'dichotomy'],
  },
  {
    title: 'Late Night Epiphany',
    text: 'At 3 AM, the morbidity of the situation finally hit him. The homeostasis of his sleep cycle had been disrupted for weeks. The etiology was clear: too much coffee, too many deadlines. But as he stared at the in vitro results glowing on his monitor, a prophylaxis plan began to form — one that would ameliorate his work-life balance once and for all.',
    vocab: ['morbidity', 'homeostasis', 'etiology', 'in vitro', 'prophylaxis', 'ameliorate'],
  },
];

/** Build passage from template + annotated words */
function buildPassage(
  source: TextSourceMode,
  variant: number,
  existing: Record<TextSourceMode, ReadingPassage>
): ReadingPassage {
  // For non-AI sources, rotate through the fixed passage list
  return existing[source];
}

/** Tokenizer reusing the shared vocab set */
const allVocab = new Set([
  'groggy', 'hangry', 'pharmacokinetics', 'ephemeral', 'pragmatic',
  'ubiquitous', 'coherent', 'cogent', 'dichotomy', 'conflate',
  'universally', 'possession', 'rightful',
  'confluence', 'morbidity', 'juxtaposition',
  'homeostasis', 'etiology', 'in vitro', 'prophylaxis', 'ameliorate',
]);

function tokenize(text: string): ReadingSentence[] {
  const sentences = text.split(/(?<=[.!?])\s+/);
  let globalCharOffset = 0;
  const result: ReadingSentence[] = [];

  for (const sentence of sentences) {
    const words = sentence.split(/(\s+)/);
    const tokens: AnnotatedToken[] = [];
    let charPos = globalCharOffset;

    for (const part of words) {
      if (part.trim() === '') {
        charPos += part.length;
        continue;
      }
      const cleanWord = part.replace(/[^a-zA-Z-']/g, '');
      const isVocab = allVocab.has(cleanWord.toLowerCase());

      tokens.push({
        word: part,
        isVocab,
        definition: isVocab ? `Definition of "${cleanWord}" (tap for more)` : undefined,
        charStart: charPos,
        charEnd: charPos + part.length,
      });

      charPos += part.length;
    }

    result.push({ id: `s-${result.length}`, tokens });
    globalCharOffset = charPos + 1;
  }

  return result;
}

function buildReadingPassage(aiIndex: number): Record<TextSourceMode, ReadingPassage> {
  const ai = aiPassages[aiIndex % aiPassages.length];
  return {
    'ai-contextual': {
      id: `ai-${aiIndex}`,
      title: ai.title,
      source: 'ai-contextual',
      paragraphs: [{ id: 'p1', sentences: tokenize(ai.text) }],
      annotatedWords: ai.vocab.map((w) => ({ word: w, definition: `Learn "${w}"`, phonetic: '' })),
    },
    news: {
      id: 'news-1',
      title: 'Bees Can Recognise Human Faces',
      author: 'Nature Briefing',
      source: 'news',
      paragraphs: [{
        id: 'p1',
        sentences: tokenize(
          'Scientists have discovered that honeybees can recognise and remember individual human faces. The study, published this week, suggests that these ubiquitous insects use a process remarkably similar to human facial recognition — piecing together features like eyebrows and lips into a coherent pattern. "It challenges the false dichotomy between simple insect cognition and vertebrate intelligence," said lead researcher Dr. Adrian Dyer.'
        ),
      }],
      annotatedWords: [
        { word: 'ubiquitous', definition: 'found everywhere', phonetic: '/juːˈbɪkwɪtəs/' },
        { word: 'coherent', definition: 'logical and consistent', phonetic: '/koʊˈhɪrənt/' },
        { word: 'dichotomy', definition: 'a division into two contrasting things', phonetic: '/daɪˈkɒtəmi/' },
      ],
    },
    literature: {
      id: 'lit-1',
      title: 'Pride and Prejudice',
      author: 'Jane Austen',
      source: 'literature',
      paragraphs: [{
        id: 'p1',
        sentences: tokenize(
          'It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife. However little known the feelings or views of such a man may be on his first entering a neighbourhood, this truth is so well fixed in the minds of the surrounding families, that he is considered the rightful property of some one or other of their daughters.'
        ),
      }],
      annotatedWords: [
        { word: 'universally', definition: 'by everyone; in every case', phonetic: '/ˌjuːnɪˈvɜːrsəli/' },
        { word: 'possession', definition: 'the state of having or owning something', phonetic: '/pəˈzeʃən/' },
        { word: 'rightful', definition: 'legally or morally correct', phonetic: '/ˈraɪtfʊl/' },
      ],
    },
    cultural: {
      id: 'cul-1',
      title: 'Chenpi Coffee: Where Chinese Apothecary Meets Espresso',
      author: 'Cultural Blend',
      source: 'cultural',
      paragraphs: [{
        id: 'p1',
        sentences: tokenize(
          'In a sunlit corner of Guangzhou\'s old town, a barista carefully drops a sliver of twenty-year-aged chenpi — dried tangerine peel — into a double shot of espresso. The resulting brew carries an unexpected citrus depth, earthy and slightly medicinal, yet oddly harmonious. This is not a gimmick. It is the latest chapter in a broader cultural confluence: traditional Chinese herbal shops, faced with the morbidity of declining foot traffic, are reimagining themselves as third-wave coffee bars. The juxtaposition of ancient apothecary jars and La Marzocco machines is, quite simply, magic.'
        ),
      }],
      annotatedWords: [
        { word: 'confluence', definition: 'the merging of two or more things', phonetic: '/ˈkɒnfluːəns/' },
        { word: 'morbidity', definition: 'the condition of being diseased or declining', phonetic: '/mɔːrˈbɪdəti/' },
        { word: 'juxtaposition', definition: 'placing contrasting things side by side', phonetic: '/ˌdʒʌkstəpəˈzɪʃən/' },
      ],
    },
  };
}

export function ReadingSalon() {
  const { activeTextSource, setActiveTextSource } = useAppStore();
  const {
    playbackState, speed,
    currentTime, duration, setSpeed, play, pause, resume, stop,
  } = useTTS();

  const [aiVariant, setAiVariant] = useState(0);
  const [passages, setPassages] = useState(() => buildReadingPassage(0));

  const passage = passages[activeTextSource];

  // Collect all sentences for playback
  const allSentences = useMemo(
    () => passage.paragraphs.flatMap((p) => p.sentences),
    [passage]
  );

  const handleSourceChange = useCallback((mode: TextSourceMode) => {
    setActiveTextSource(mode);
    stop();
    // If switching to AI mode, rotate to next variant
    if (mode === 'ai-contextual') {
      const nextVariant = aiVariant + 1;
      setAiVariant(nextVariant);
      setPassages(buildReadingPassage(nextVariant));
    }
  }, [setActiveTextSource, stop, aiVariant]);

  const handlePlay = useCallback(async () => {
    if (playbackState === 'paused') {
      resume();
      return;
    }
    await play(allSentences);
  }, [playbackState, play, resume, allSentences]);

  const handlePause = useCallback(() => { pause(); }, [pause]);
  const handleStop = useCallback(() => { stop(); }, [stop]);

  const handleRegenerate = useCallback(() => {
    stop();
    const nextVariant = aiVariant + 1;
    setAiVariant(nextVariant);
    const newPassages = buildReadingPassage(nextVariant);
    setPassages(newPassages);
    // If currently on a non-AI tab, switch to AI to show the new passage
    if (activeTextSource !== 'ai-contextual') {
      setActiveTextSource('ai-contextual');
    }
  }, [stop, aiVariant, activeTextSource, setActiveTextSource]);

  return (
    <div
      style={{
        maxWidth: '720px',
        margin: '0 auto',
        padding: '32px 20px',
      }}
    >
      {/* Header */}
      <div style={{ marginBottom: '12px' }}>
        <h1
          style={{
            fontFamily: MacaronFont.sans,
            fontSize: MacaronFont.size['3xl'],
            fontWeight: 700,
            color: MacaronColors.text,
            margin: '0 0 8px 0',
          }}
        >
          Immersion Reading & Audio
        </h1>
        <p
          style={{
            fontFamily: MacaronFont.sans,
            fontSize: MacaronFont.size.sm,
            color: MacaronColors.textSecondary,
            margin: 0,
          }}
        >
          Tap any highlighted word for its definition. Listen along with TTS.
        </p>
      </div>

      {/* Audio Player */}
      <div style={{ marginBottom: '24px' }}>
        <AudioPlayer
          playbackState={playbackState}
          speed={speed}
          currentTime={currentTime}
          duration={duration}
          onPlay={handlePlay}
          onPause={handlePause}
          onStop={handleStop}
          onSpeedChange={setSpeed}
        />
      </div>

      {/* Source Selector */}
      <SourceSelector active={activeTextSource} onChange={handleSourceChange} />

      {/* Passage card — no overflow so popovers aren't clipped */}
      <div
        style={{
          background: MacaronColors.white,
          borderRadius: '16px',
          padding: '32px',
          boxShadow: '0 2px 16px rgba(58,71,80,0.08)',
          wordBreak: 'break-word',
          overflowWrap: 'break-word',
        }}
      >
        <HighlightedText passage={passage} />
      </div>

      {/* AI Generate Button */}
      <div style={{ marginTop: '24px', textAlign: 'center' }}>
        <Button variant="ghost" onClick={handleRegenerate}>
          Regenerate AI Passage
        </Button>
      </div>
    </div>
  );
}
