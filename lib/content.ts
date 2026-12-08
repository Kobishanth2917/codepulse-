// Types and loader for lesson content files in content/cpp/<lesson>/.
// C++ code and memory diagram data are the same in every language, so they
// live only in en.json. ta.json / si.json hold only the translated text and
// are merged on top of en.json.
import type { Lang } from '@/lib/i18n';

export type Lesson = {
  slug: string;
  level: number;
  number: number;
  title: string;
  what: string;
  whatMore: string;
  code: string;
  codeNotes: { line: string; note: string }[];
  behindVisual: MemoryVisual | FlowVisual | SizesVisual;
  behind: {
    intro: string;
    steps: string[];
    /** Memory visual only. */
    reserved?: string;
    free?: string;
    /** Flow visual only: translated stage labels (fall back to behindVisual.stages). */
    stageLabels?: string[];
  };
  realWorld: { icon: string; title: string; body: string }[];
  /** input: what the learner types on the keyboard (for cin). Shows an input box when set. */
  tryIt: { intro: string; starter: string; input?: string };
  play: { title: string; body: string; href: string; xp: number };
};

/** Behind the Scenes: a line of code filling a memory box, step by step. */
export type MemoryVisual = {
  kind?: 'memory';
  line: string;
  boxes: string[];
  target: number;
  name: string;
  value: string;
  binary: string;
  bytes: number;
  steps: { show: 'reserved' | 'value' | 'name'; highlight: string }[];
};

/** Behind the Scenes: a row of stages (like preprocessor → compiler → linker).
 *  Each step lights up one stage and shows what it hands on (the chip). */
export type FlowVisual = {
  kind: 'flow';
  /** Optional code shown above the stages. */
  code?: string;
  stages: string[];
  steps: { stage: number; chip: string }[];
};

/** Behind the Scenes: types side by side, each with its bytes drawn as blocks.
 *  Step n shows rows 0..steps[n].show. */
export type SizesVisual = {
  kind: 'sizes';
  rows: { type: string; code: string; bytes: number }[];
  steps: { show: number }[];
};

/** Text for one language. Missing fields fall back to English. */
export type LessonText = Partial<Omit<Lesson, 'tryIt' | 'play'>> & {
  tryIt?: Partial<Lesson['tryIt']>;
  play?: Partial<Lesson['play']>;
};

export type Localized = Record<Lang, string>;

export type QuizQuestion = {
  id: string;
  question: Localized;
  options: string[];
  /** Translated options. Leave out when the options are code or numbers. */
  optionsText?: Partial<Record<Lang, string[]>>;
  /** Show options in the code font. */
  code?: boolean;
  /** Index of the correct option. */
  answer: number;
  explain: Localized;
};

export type Quiz = { xpPerQuestion: number; questions: QuizQuestion[] };

export function mergeLesson(en: Lesson, text: LessonText): Lesson {
  return {
    ...en,
    ...text,
    behind: { ...en.behind, ...text.behind },
    tryIt: { ...en.tryIt, ...text.tryIt },
    play: { ...en.play, ...text.play },
  } as Lesson;
}
