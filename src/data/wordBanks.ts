// ========================
// Seed Word Banks for 4 Categories
// Each word initialized with default SM-2 state.
// ========================

import type { VocabWord, WordCategory } from '../types';
import { createInitialReviewState } from '../utils/sm2';

function w(
  id: string,
  word: string,
  phonetic: string,
  partOfSpeech: string,
  definition: string,
  exampleSentence: string,
  category: WordCategory,
  difficulty: 1 | 2 | 3 | 4 | 5
): VocabWord {
  return {
    id,
    word,
    phonetic,
    partOfSpeech,
    definition,
    exampleSentence,
    category,
    difficulty,
    reviewState: createInitialReviewState(),
    wrongCount: 0,
    lastWrongDate: null,
  };
}

// ─── Category 1: Daily Life ────────────────────────────

export const dailyLifeWords: VocabWord[] = [
  w('dl-1', 'groggy', '/ˈɡrɒɡi/', 'adj.', 'feeling weak, dizzy, or unable to think clearly (usually after waking up or being sick)', "I always feel groggy if I don't have my morning coffee.", 'daily-life', 2),
  w('dl-2', 'binge-watch', '/ˈbɪndʒ wɒtʃ/', 'v.', 'to watch multiple episodes of a TV show in rapid succession', 'We binge-watched the entire season in one weekend.', 'daily-life', 1),
  w('dl-3', 'hangry', '/ˈhæŋɡri/', 'adj.', 'bad-tempered or irritable as a result of hunger', "Sorry I snapped at you — I was just hangry. Let's get lunch.", 'daily-life', 2),
  w('dl-4', 'cringe', '/krɪndʒ/', 'v./adj.', 'to feel embarrassed or ashamed; also describes something awkwardly embarrassing', 'That speech was so awkward it made me cringe.', 'daily-life', 1),
  w('dl-5', 'flick through', '/flɪk θruː/', 'phr. v.', 'to look through a book, magazine, or channel quickly', 'I flicked through the magazine while waiting at the dentist.', 'daily-life', 2),
  w('dl-6', 'catch up', '/kætʃ ʌp/', 'phr. v.', 'to exchange news or spend time with someone you have not seen recently', "Let's grab a coffee and catch up this weekend!", 'daily-life', 1),
  w('dl-7', 'zoned out', '/zoʊnd aʊt/', 'adj.', 'not paying attention because you are tired, bored, or daydreaming', 'I totally zoned out during that three-hour meeting.', 'daily-life', 2),
  w('dl-8', 'fidget', '/ˈfɪdʒɪt/', 'v.', 'to make small restless movements, especially of the hands, from nervousness or boredom', 'He kept fidgeting with his pen throughout the interview.', 'daily-life', 3),
];

// ─── Category 2: Advanced Writing ──────────────────────

export const advancedWritingWords: VocabWord[] = [
  w('aw-1', 'ubiquitous', '/juːˈbɪkwɪtəs/', 'adj.', 'present, appearing, or found everywhere', 'Smartphones have become ubiquitous in modern urban life.', 'advanced-writing', 3),
  w('aw-2', 'ephemeral', '/ɪˈfemərəl/', 'adj.', 'lasting for a very short time; fleeting', 'Social media fame is often ephemeral — here today, gone tomorrow.', 'advanced-writing', 4),
  w('aw-3', 'pragmatic', '/præɡˈmætɪk/', 'adj.', 'dealing with things sensibly and realistically; practical rather than idealistic', 'We need a pragmatic solution, not a perfect one.', 'advanced-writing', 3),
  w('aw-4', 'juxtapose', '/ˈdʒʌkstəpoʊz/', 'v.', 'to place close together for contrasting effect', 'The documentary juxtaposes scenes of wealth with images of poverty.', 'advanced-writing', 4),
  w('aw-5', 'ameliorate', '/əˈmiːliəreɪt/', 'v.', 'to make a bad or unpleasant situation better', 'New policies aim to ameliorate the housing crisis.', 'advanced-writing', 5),
  w('aw-6', 'cogent', '/ˈkoʊdʒənt/', 'adj.', '(of an argument or case) clear, logical, and convincing', 'She presented a cogent argument for restructuring the department.', 'advanced-writing', 4),
  w('aw-7', 'conflate', '/kənˈfleɪt/', 'v.', 'to combine or mix two or more things into one, often erroneously', "Don't conflate correlation with causation.", 'advanced-writing', 4),
  w('aw-8', 'dichotomy', '/daɪˈkɒtəmi/', 'n.', 'a division or contrast between two things', 'The false dichotomy between "hard" and "soft" skills limits our thinking.', 'advanced-writing', 4),
];

// ─── Category 3: Academic (Medical/Life Sciences) ──────

export const academicWords: VocabWord[] = [
  w('ac-1', 'homeostasis', '/ˌhoʊmiəˈsteɪsɪs/', 'n.', 'the tendency toward a relatively stable equilibrium between interdependent elements, especially in physiology', 'The body maintains homeostasis through complex feedback loops.', 'academic', 5),
  w('ac-2', 'etiology', '/ˌiːtiˈɒlədʒi/', 'n.', 'the cause or origin of a disease or condition', 'The etiology of autoimmune disorders remains poorly understood.', 'academic', 5),
  w('ac-3', 'pathogenesis', '/ˌpæθəˈdʒenəsɪs/', 'n.', 'the manner of development of a disease', 'Researchers are studying the molecular pathogenesis of Alzheimer\'s.', 'academic', 5),
  w('ac-4', 'morbidity', '/mɔːrˈbɪdəti/', 'n.', 'the condition of being diseased; the rate of disease in a population', 'The comorbidity of diabetes and hypertension is well documented.', 'academic', 4),
  w('ac-5', 'in vitro', '/ɪn ˈviːtroʊ/', 'adv./adj.', '(of a process) performed or taking place in a test tube or culture dish', 'In vitro studies showed promising results before animal trials.', 'academic', 3),
  w('ac-6', 'pharmacokinetics', '/ˌfɑːrməkoʊkɪˈnetɪks/', 'n.', 'the study of how the body absorbs, distributes, metabolizes, and excretes a drug', 'Understanding pharmacokinetics is crucial for determining proper dosing.', 'academic', 5),
  w('ac-7', 'prophylaxis', '/ˌproʊfɪˈlæksɪs/', 'n.', 'action taken to prevent disease, especially by specified means', 'Antibiotic prophylaxis is standard before certain dental procedures.', 'academic', 4),
  w('ac-8', 'idiopathic', '/ˌɪdiəˈpæθɪk/', 'adj.', 'relating to any disease or condition that arises spontaneously with no known cause', 'Most cases of essential tremor are idiopathic.', 'academic', 5),
];

// ─── Category 4: Memes & Internet Slang ────────────────

export const memesSlangWords: VocabWord[] = [
  w('ms-1', 'no cap', '/noʊ kæp/', 'phr.', 'slang: "no lie" or "for real" — used to emphasize truthfulness', 'That was the best burger I\'ve ever had, no cap.', 'memes-slang', 1),
  w('ms-2', 'rent-free', '/rent friː/', 'adj.', 'slang: something that lives in your head without paying "rent" — an obsession', 'That catchy song has been living in my head rent-free all week.', 'memes-slang', 2),
  w('ms-3', 'touch grass', '/tʌtʃ ɡræs/', 'phr.', 'internet slang: go outside and reconnect with reality (said to someone who spends too much time online)', 'You\'ve been arguing on Twitter for 3 hours. Go touch grass.', 'memes-slang', 1),
  w('ms-4', 'cheugy', '/ˈtʃuːɡi/', 'adj.', 'slang: outdated, untrendy, or trying too hard (especially millennial aesthetics)', 'Skinny jeans and side parts are considered cheugy by Gen Z.', 'memes-slang', 2),
  w('ms-5', 'slaps', '/slæps/', 'v.', 'slang: (of music or food) is excellent, hits hard, is amazing', 'This new album absolutely slaps. Every track is fire.', 'memes-slang', 1),
  w('ms-6', 'main character energy', '/meɪn ˈkærɪktər ˈenərdʒi/', 'n.', 'slang: the confident, self-assured aura of someone who acts like the protagonist of their own story', 'She walked into the room with such main character energy.', 'memes-slang', 2),
  w('ms-7', 'iykyk', '/aɪ waɪ keɪ waɪ keɪ/', 'abbr.', 'acronym: "if you know, you know" — used to reference an inside joke or niche knowledge', 'That late-night diner on 5th Street... iykyk.', 'memes-slang', 1),
  w('ms-8', 'delulu', '/dɪˈluːluː/', 'adj.', 'slang: delusional (used playfully about unrealistic hopes or crushes)', 'I\'m fully delulu thinking I can finish this project by Friday.', 'memes-slang', 1),
];

// ─── Master Word Bank ───────────────────────────────────

export const categoryWordBanks: Record<WordCategory, VocabWord[]> = {
  'daily-life': dailyLifeWords,
  'advanced-writing': advancedWritingWords,
  academic: academicWords,
  'memes-slang': memesSlangWords,
};

export const allWords: VocabWord[] = [
  ...dailyLifeWords,
  ...advancedWritingWords,
  ...academicWords,
  ...memesSlangWords,
];
