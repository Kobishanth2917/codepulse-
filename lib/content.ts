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
  behindVisual: {
    line: string;
    boxes: string[];
    target: number;
    name: string;
    value: string;
    binary: string;
    bytes: number;
    steps: { show: 'reserved' | 'value' | 'name'; highlight: string }[];
  };
  behind: { intro: string; steps: string[]; reserved: string; free: string };
  realWorld: { icon: string; title: string; body: string }[];
  tryIt: { intro: string; starter: string };
  play: { title: string; body: string; href: string; xp: number };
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
