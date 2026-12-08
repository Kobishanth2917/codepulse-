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
import dataTypesEn from '@/content/cpp/06-data-types/en.json';
import dataTypesTa from '@/content/cpp/06-data-types/ta.json';
import dataTypesSi from '@/content/cpp/06-data-types/si.json';
import dataTypesQuiz from '@/content/cpp/06-data-types/quiz.json';
import constantsEn from '@/content/cpp/07-constants/en.json';
import constantsTa from '@/content/cpp/07-constants/ta.json';
import constantsSi from '@/content/cpp/07-constants/si.json';
import constantsQuiz from '@/content/cpp/07-constants/quiz.json';
import inputCinEn from '@/content/cpp/08-input-cin/en.json';
import inputCinTa from '@/content/cpp/08-input-cin/ta.json';
import inputCinSi from '@/content/cpp/08-input-cin/si.json';
import inputCinQuiz from '@/content/cpp/08-input-cin/quiz.json';
import typeCastingEn from '@/content/cpp/09-type-casting/en.json';
import typeCastingTa from '@/content/cpp/09-type-casting/ta.json';
import typeCastingSi from '@/content/cpp/09-type-casting/si.json';
import typeCastingQuiz from '@/content/cpp/09-type-casting/quiz.json';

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
  'data-types': {
    content: { en: dataTypesEn as Lesson, ta: dataTypesTa as LessonText, si: dataTypesSi as LessonText },
    quiz: dataTypesQuiz as Quiz,
  },
  'constants': {
    content: { en: constantsEn as Lesson, ta: constantsTa as LessonText, si: constantsSi as LessonText },
    quiz: constantsQuiz as Quiz,
  },
  'input-cin': {
    content: { en: inputCinEn as Lesson, ta: inputCinTa as LessonText, si: inputCinSi as LessonText },
    quiz: inputCinQuiz as Quiz,
  },
  'type-casting': {
    content: { en: typeCastingEn as Lesson, ta: typeCastingTa as LessonText, si: typeCastingSi as LessonText },
    quiz: typeCastingQuiz as Quiz,
  },
};
