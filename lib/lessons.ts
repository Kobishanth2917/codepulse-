// Which lessons have content files. app/learn/cpp/[slug]/page.tsx shows the full
// lesson for slugs listed here, and a "being built" page for the others.
// To add a lesson: create content/cpp/<nn-slug>/ files, import them, add an entry.
import type { Lesson, LessonText, Quiz } from '@/lib/content';
import whatIsCppEn from '@/content/cpp/01-what-is-cpp/en.json';
import whatIsCppTa from '@/content/cpp/01-what-is-cpp/ta.json';
import whatIsCppSi from '@/content/cpp/01-what-is-cpp/si.json';
import whatIsCppQuiz from '@/content/cpp/01-what-is-cpp/quiz.json';
import firstProgramEn from '@/content/cpp/02-first-program/en.json';
import firstProgramTa from '@/content/cpp/02-first-program/ta.json';
import firstProgramSi from '@/content/cpp/02-first-program/si.json';
import firstProgramQuiz from '@/content/cpp/02-first-program/quiz.json';
import outputCoutEn from '@/content/cpp/03-output-cout/en.json';
import outputCoutTa from '@/content/cpp/03-output-cout/ta.json';
import outputCoutSi from '@/content/cpp/03-output-cout/si.json';
import outputCoutQuiz from '@/content/cpp/03-output-cout/quiz.json';
import commentsEn from '@/content/cpp/04-comments/en.json';
import commentsTa from '@/content/cpp/04-comments/ta.json';
import commentsSi from '@/content/cpp/04-comments/si.json';
import commentsQuiz from '@/content/cpp/04-comments/quiz.json';
import variablesEn from '@/content/cpp/05-variables/en.json';
import variablesTa from '@/content/cpp/05-variables/ta.json';
import variablesSi from '@/content/cpp/05-variables/si.json';
import variablesQuiz from '@/content/cpp/05-variables/quiz.json';

export type LessonBundle = {
  content: { en: Lesson; ta: LessonText; si: LessonText };
  quiz: Quiz;
};

export const lessonContent: Partial<Record<string, LessonBundle>> = {
  'what-is-cpp': {
    content: { en: whatIsCppEn as Lesson, ta: whatIsCppTa as LessonText, si: whatIsCppSi as LessonText },
    quiz: whatIsCppQuiz as Quiz,
  },
  'first-program': {
    content: { en: firstProgramEn as Lesson, ta: firstProgramTa as LessonText, si: firstProgramSi as LessonText },
    quiz: firstProgramQuiz as Quiz,
  },
  'output-cout': {
    content: { en: outputCoutEn as Lesson, ta: outputCoutTa as LessonText, si: outputCoutSi as LessonText },
    quiz: outputCoutQuiz as Quiz,
  },
  'comments': {
    content: { en: commentsEn as Lesson, ta: commentsTa as LessonText, si: commentsSi as LessonText },
    quiz: commentsQuiz as Quiz,
  },
  variables: {
    content: { en: variablesEn as Lesson, ta: variablesTa as LessonText, si: variablesSi as LessonText },
    quiz: variablesQuiz as Quiz,
  },
};
