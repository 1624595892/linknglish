// ========================
// Speaking Theater — Situational Dialogue Practice
// Custom scenario input + Web Speech API voice input
// ========================

import { useState, useRef, useCallback } from 'react';
import { ChatBubble } from './ChatBubble';
import { MacaronColors, MacaronRadius, MacaronFont } from '../../constants/theme';
import { Button } from '../common/Button';
import type { Scenario, DialogueTurn, DialogueToken } from '../../types';

// Web Speech API types (not in standard TS lib)
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}
interface SpeechRecognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: Event) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechRecognition;
    webkitSpeechRecognition?: new () => SpeechRecognition;
  }
}

// ─── Tokenizer word lookup ──────────────────────────────

const knownWords: Record<string, string> = {
  groggy: 'feeling weak and unable to think clearly',
  slaps: 'slang: excellent, amazing, hits hard',
  'no cap': 'slang: no lie, for real',
  cheugy: 'slang: outdated, untrendy',
  confluence: 'the merging of two or more things',
  zonked: 'completely exhausted',
  conflate: 'to mix two things together, often mistakenly',
  pragmatic: 'practical and realistic',
  ameliorate: 'to make a bad situation better',
  ubiquitous: 'found everywhere',
  cogent: 'clear, logical, and convincing',
  'in vitro': 'performed in a test tube or culture dish',
  pharmacokinetics: 'how the body processes a drug',
  etiology: 'the cause or origin of a disease',
  idiopathic: 'arising spontaneously with no known cause',
  prophylaxis: 'preventive treatment',
  morbidity: 'the condition of being diseased',
  pathogenesis: 'the development of a disease',
  homeostasis: 'stable equilibrium in the body',
};

// ─── Demo Scenarios ──────────────────────────────────────

const demoSenarios: Scenario[] = [
  {
    id: 'daily-1',
    title: 'Coffee Shop Small Talk',
    description: 'Casual chat while waiting for your latte.',
    category: 'daily',
    turns: [
      { id: 't1', role: 'ai', text: "Hey! I haven't seen you in ages. How have you been?", tokens: tokenize("Hey! I haven't seen you in ages. How have you been?") },
      { id: 't2', role: 'user', text: "I know, right? Just been swamped with work. I'm totally zonked.", tokens: tokenize("I know, right? Just been swamped with work. I'm totally zonked.") },
      { id: 't3', role: 'ai', text: 'Tell me about it. I had to pull an all-nighter last week — felt so groggy the next day.', tokens: tokenize('Tell me about it. I had to pull an all-nighter last week — felt so groggy the next day.') },
      { id: 't4', role: 'user', text: "Oof, that's rough. At least the coffee here absolutely slaps.", tokens: tokenize("Oof, that's rough. At least the coffee here absolutely slaps.") },
      { id: 't5', role: 'ai', text: "No cap, it's the best in the neighborhood. Have you tried their chenpi latte?", tokens: tokenize("No cap, it's the best in the neighborhood. Have you tried their chenpi latte?") },
      { id: 't6', role: 'user', text: "Not yet! That sounds so fancy. Is it worth the hype, or is it kind of cheugy?", tokens: tokenize("Not yet! That sounds so fancy. Is it worth the hype, or is it kind of cheugy?") },
      { id: 't7', role: 'ai', text: "Definitely not cheugy — it's this amazing confluence of traditional Chinese medicine and modern coffee culture.", tokens: tokenize("Definitely not cheugy — it's this amazing confluence of traditional Chinese medicine and modern coffee culture.") },
      { id: 't8', role: 'user', text: "Okay, I'm sold. Next round's on me!", tokens: tokenize("Okay, I'm sold. Next round's on me!") },
    ],
  },
  {
    id: 'work-1',
    title: 'Pitching a Project Idea',
    description: 'Presenting a new initiative to your team lead.',
    category: 'workplace',
    turns: [
      { id: 't1', role: 'ai', text: "Thanks for putting this together. Walk me through your proposal — and don't conflate the short-term metrics with the long-term vision.", tokens: tokenize("Thanks for putting this together. Walk me through your proposal — and don't conflate the short-term metrics with the long-term vision.") },
      { id: 't2', role: 'user', text: "Absolutely. Our current approach is too fragmented — we need a more pragmatic, unified platform strategy.", tokens: tokenize("Absolutely. Our current approach is too fragmented — we need a more pragmatic, unified platform strategy.") },
      { id: 't3', role: 'ai', text: "I agree. But your timeline seems ambitious. How do you plan to ameliorate the resource constraints we discussed last quarter?", tokens: tokenize("I agree. But your timeline seems ambitious. How do you plan to ameliorate the resource constraints we discussed last quarter?") },
      { id: 't4', role: 'user', text: "By phasing the rollout. Phase one is ubiquitous across all teams within six weeks — then we iterate based on real data.", tokens: tokenize("By phasing the rollout. Phase one is ubiquitous across all teams within six weeks — then we iterate based on real data.") },
      { id: 't5', role: 'ai', text: "That's a cogent argument. I'd like to see the risk analysis by Friday. But tentatively, green light.", tokens: tokenize("That's a cogent argument. I'd like to see the risk analysis by Friday. But tentatively, green light.") },
      { id: 't6', role: 'user', text: "Great! I'll have the full deck in your inbox by EOD Thursday.", tokens: tokenize("Great! I'll have the full deck in your inbox by EOD Thursday.") },
    ],
  },
  {
    id: 'acad-1',
    title: 'Study Group Discussion',
    description: 'Debating experimental design in a lab meeting.',
    category: 'academic',
    turns: [
      { id: 't1', role: 'ai', text: "Our in vitro results are promising, but we can't ignore the pharmacokinetics before moving to animal models.", tokens: tokenize("Our in vitro results are promising, but we can't ignore the pharmacokinetics before moving to animal models.") },
      { id: 't2', role: 'user', text: "Right, and the etiology of this condition is still idiopathic in 60% of cases — that complicates the model.", tokens: tokenize("Right, and the etiology of this condition is still idiopathic in 60% of cases — that complicates the model.") },
      { id: 't3', role: 'ai', text: "Exactly. I think we should run a prophylaxis arm in the next cohort to test preventive efficacy.", tokens: tokenize("Exactly. I think we should run a prophylaxis arm in the next cohort to test preventive efficacy.") },
      { id: 't4', role: 'user', text: "Agreed. And let's monitor morbidity markers weekly — the pathogenesis might accelerate under stress conditions.", tokens: tokenize("Agreed. And let's monitor morbidity markers weekly — the pathogenesis might accelerate under stress conditions.") },
      { id: 't5', role: 'ai', text: "Good call. I'll draft the protocol tonight. Homeostasis endpoints for the primary analysis?", tokens: tokenize("Good call. I'll draft the protocol tonight. Homeostasis endpoints for the primary analysis?") },
      { id: 't6', role: 'user', text: "Homeostasis and inflammatory cytokines. Let's reconvene Tuesday.", tokens: tokenize("Homeostasis and inflammatory cytokines. Let's reconvene Tuesday.") },
    ],
  },
];

// ─── Tokenizer ───────────────────────────────────────────

function tokenize(text: string): DialogueToken[] {
  const words = text.split(/(\s+)/);
  const tokens: DialogueToken[] = [];
  let idx = 0;

  for (const part of words) {
    if (part.trim() === '') {
      tokens.push({ word: part, index: idx++ });
      continue;
    }
    const cleanPart = part.replace(/[^a-zA-Z-'\s]/g, '').toLowerCase();
    const def = knownWords[cleanPart];
    tokens.push({ word: part, index: idx++, definition: def });
  }

  return tokens;
}

// ─── AI Responses by Category ────────────────────────────

const aiReplies: Record<string, string[]> = {
  daily: [
    "That's so real. Tell me more about your day — any fun plans coming up?",
    "Haha, I totally get that vibe. What's been the highlight of your week so far?",
    "No way! That reminds me of something similar that happened to me last month.",
  ],
  workplace: [
    "Interesting perspective. How would you quantify the impact of that approach?",
    "Great point. Have you discussed this with the broader team yet?",
    "I see the vision. What would be your first concrete step to make this happen?",
  ],
  academic: [
    "Fascinating. How does that align with the current literature on this topic?",
    "That's a solid hypothesis. What controls would you set up to test it?",
    "Good observation. Have you considered the confounding variables here?",
  ],
};

// ─── Component ───────────────────────────────────────────

export function SpeakingTheater() {
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [conversation, setConversation] = useState<DialogueTurn[]>(demoSenarios[0].turns);
  const [activeCategory, setActiveCategory] = useState<'daily' | 'workplace' | 'academic'>('daily');

  // Custom scenario
  const [customScenario, setCustomScenario] = useState('');
  const [isCustom, setIsCustom] = useState(false);

  // Voice input — ref-based to avoid stale closure issues
  const [isListening, setIsListening] = useState(false);
  const isListeningRef = useRef(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  // Separate interim text for real-time display while speaking
  const [interimText, setInterimText] = useState('');
  const interimRef = useRef('');

  const cleanupRecognition = useCallback(() => {
    if (recognitionRef.current) {
      try { recognitionRef.current.abort(); } catch { /* ignore */ }
      recognitionRef.current = null;
    }
    setIsListening(false);
    isListeningRef.current = false;
    setInterimText('');
    interimRef.current = '';
  }, []);

  const startRecognition = useCallback(() => {
    const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Ctor) return;

    // Clean up any previous instance first
    cleanupRecognition();

    const recognition = new Ctor();
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interim = '';
      let final = '';

      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i];
        const text = result[0]?.transcript || '';
        if (result.isFinal) {
          final += text;
        } else {
          interim += text;
        }
      }

      // Append final text to the real input
      if (final.trim()) {
        setUserInput((prev) => {
          const cleanPrev = prev.replace(interimRef.current, '').trim();
          return cleanPrev ? cleanPrev + ' ' + final.trim() : final.trim();
        });
        setInterimText('');
        interimRef.current = '';
      } else if (interim.trim()) {
        // Show interim text so user sees real-time feedback
        setInterimText(interim);
        interimRef.current = interim;
      }
    };

    recognition.onerror = () => {
      // Only clean up if not already stopped by onend
      if (isListeningRef.current) {
        cleanupRecognition();
      }
    };

    recognition.onend = () => {
      // Flush any remaining interim text as final
      if (interimRef.current.trim()) {
        setUserInput((prev) => {
          const cleanPrev = prev.replace(interimRef.current, '').trim();
          return cleanPrev ? cleanPrev + ' ' + interimRef.current.trim() : interimRef.current.trim();
        });
      }
      setIsListening(false);
      isListeningRef.current = false;
      recognitionRef.current = null;
      setInterimText('');
      interimRef.current = '';
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
      setIsListening(true);
      isListeningRef.current = true;
    } catch {
      // Permission denied or already started
    }
  }, [cleanupRecognition]);

  const toggleVoiceInput = useCallback(() => {
    if (isListeningRef.current) {
      cleanupRecognition();
    } else {
      startRecognition();
    }
  }, [cleanupRecognition, startRecognition]);

  // Start custom scenario
  const handleStartCustom = () => {
    if (!customScenario.trim()) return;
    const topic = customScenario.trim();

    // Generate a custom scenario based on user input
    const customTurns: DialogueTurn[] = [
      {
        id: 'ai-start',
        role: 'ai',
        text: `Let's practice: ${topic}. I'll start — tell me about your experience or thoughts on this topic.`,
        tokens: tokenize(`Let's practice: ${topic}. I'll start — tell me about your experience or thoughts on this topic.`),
      },
    ];

    setConversation(customTurns);
    setIsCustom(true);
    setCustomScenario('');
  };

  const handleScenarioChange = (index: number) => {
    setScenarioIndex(index);
    setConversation(demoSenarios[index].turns);
    setUserInput('');
    setIsCustom(false);
    setActiveCategory(demoSenarios[index].category);
  };

  const handleSend = () => {
    if (!userInput.trim()) return;
    const newTurn: DialogueTurn = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: userInput.trim(),
      tokens: tokenize(userInput.trim()),
    };
    setConversation((prev) => [...prev, newTurn]);
    setUserInput('');

    // AI response
    setTimeout(() => {
      const replies = aiReplies[activeCategory] || aiReplies.daily;
      const reply = replies[Math.floor(Math.random() * replies.length)];
      const aiResponse: DialogueTurn = {
        id: `ai-${Date.now()}`,
        role: 'ai',
        text: reply,
        tokens: tokenize(reply),
      };
      setConversation((prev) => [...prev, aiResponse]);
    }, 1000);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const hasSpeechRecognition = !!window.SpeechRecognition || !!window.webkitSpeechRecognition;

  return (
    <div
      style={{
        maxWidth: '640px',
        margin: '0 auto',
        padding: '32px 20px',
        height: 'calc(100vh - 80px)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Header */}
      <div style={{ marginBottom: '16px' }}>
        <h1
          style={{
            fontFamily: MacaronFont.sans,
            fontSize: MacaronFont.size['3xl'],
            fontWeight: 700,
            color: MacaronColors.text,
            margin: '0 0 4px 0',
          }}
        >
          Speaking Theater
        </h1>
        <p
          style={{
            fontFamily: MacaronFont.sans,
            fontSize: MacaronFont.size.sm,
            color: MacaronColors.textSecondary,
            margin: 0,
          }}
        >
          Tap any word for its definition. Type or speak your responses.
        </p>
      </div>

      {/* Custom Scenario Input */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          marginBottom: '12px',
        }}
      >
        <input
          type="text"
          value={customScenario}
          onChange={(e) => setCustomScenario(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') handleStartCustom(); }}
          placeholder="Or type your own scenario topic..."
          style={{
            flex: 1,
            padding: '10px 16px',
            borderRadius: MacaronRadius.full,
            border: `1px solid ${MacaronColors.border}`,
            background: MacaronColors.cream,
            fontFamily: MacaronFont.sans,
            fontSize: MacaronFont.size.sm,
            color: MacaronColors.text,
            outline: 'none',
          }}
        />
        <button
          onClick={handleStartCustom}
          disabled={!customScenario.trim()}
          style={{
            padding: '10px 16px',
            borderRadius: MacaronRadius.full,
            border: 'none',
            background: customScenario.trim() ? MacaronColors.lilac : MacaronColors.border,
            color: MacaronColors.text,
            fontFamily: MacaronFont.sans,
            fontSize: MacaronFont.size.sm,
            fontWeight: 600,
            cursor: customScenario.trim() ? 'pointer' : 'default',
            whiteSpace: 'nowrap',
            transition: 'all 0.2s ease',
          }}
        >
          Start Scene
        </button>
      </div>

      {/* Scenario Selector */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
        {demoSenarios.map((s, i) => (
          <button
            key={s.id}
            onClick={() => handleScenarioChange(i)}
            style={{
              padding: '8px 16px',
              borderRadius: MacaronRadius.full,
              border: (!isCustom && i === scenarioIndex) ? 'none' : `1px solid ${MacaronColors.border}`,
              background: (!isCustom && i === scenarioIndex) ? MacaronColors.lilac : 'transparent',
              color: MacaronColors.text,
              fontFamily: MacaronFont.sans,
              fontSize: MacaronFont.size.sm,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
          >
            {s.title}
          </button>
        ))}
      </div>

      {/* Chat Bubbles */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '16px 0',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}
      >
        {conversation.map((turn) => (
          <ChatBubble key={turn.id} turn={turn} />
        ))}
      </div>

      {/* Input Area */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          padding: '16px 0',
          borderTop: `1px solid ${MacaronColors.border}`,
          alignItems: 'center',
        }}
      >
        <input
          type="text"
          value={userInput + (interimText ? (userInput ? ' ' : '') + interimText : '')}
          onChange={(e) => { setUserInput(e.target.value); setInterimText(''); interimRef.current = ''; }}
          onKeyDown={handleKeyDown}
          placeholder="Type your response..."
          style={{
            flex: 1,
            padding: '14px 18px',
            borderRadius: MacaronRadius.full,
            border: `1px solid ${MacaronColors.border}`,
            background: MacaronColors.cream,
            fontFamily: MacaronFont.sans,
            fontSize: MacaronFont.size.base,
            color: MacaronColors.text,
            outline: 'none',
          }}
        />

        {/* Mic button for voice input */}
        {hasSpeechRecognition && (
          <button
            onClick={toggleVoiceInput}
            title={isListening ? 'Stop listening' : 'Voice input'}
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '50%',
              border: 'none',
              background: isListening ? MacaronColors.peach : MacaronColors.lilac,
              color: MacaronColors.text,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              fontSize: '20px',
              transition: 'all 0.2s ease',
              animation: isListening ? 'pulse 1.5s ease-in-out infinite' : undefined,
              flexShrink: 0,
            }}
          >
            🎤
          </button>
        )}

        <Button onClick={handleSend} disabled={!userInput.trim()}>
          Send
        </Button>
      </div>
    </div>
  );
}
