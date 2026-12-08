// Which lessons have content files. app/learn/cpp/[slug]/page.tsx shows the full
// lesson for slugs listed here, and a "being built" page for the others.
// To add a lesson: create content/cpp/<nn-slug>/ files, import them, add an entry.
import type { Lesson, LessonText, Quiz } from '@/lib/content';
import variablesEn from '@/content/cpp/05-variables/en.json';
import variablesTa from '@/content/cpp/05-variables/ta.json';
import variablesSi from '@/content/cpp/05-variables/si.json';
import variablesQuiz from '@/content/cpp/05-variables/quiz.json';

export type LessonBundle = {
  content: { en: Lesson; ta: LessonText; si: LessonText };
  quiz: Quiz;
};

export const lessonContent: Partial<Record<string, LessonBundle>> = {
  variables: {
    content: { en: variablesEn as Lesson, ta: variablesTa as LessonText, si: variablesSi as LessonText },
    quiz: variablesQuiz as Quiz,
  },
};
