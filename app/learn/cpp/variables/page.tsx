import type { Metadata } from 'next';
import LessonView from '@/components/lesson/LessonView';
import type { Lesson, LessonText, Quiz } from '@/lib/content';
import { level1 } from '@/lib/course';
import en from '@/content/cpp/05-variables/en.json';
import ta from '@/content/cpp/05-variables/ta.json';
import si from '@/content/cpp/05-variables/si.json';
import quiz from '@/content/cpp/05-variables/quiz.json';

export const metadata: Metadata = {
  title: 'Variables – C++ Lesson 5 – CodePulse',
  description: 'A variable is a named box in memory that stores a value. See what happens behind the scenes, then play Box It.',
};

export default function VariablesLessonPage() {
  return (
    <LessonView
      content={{ en: en as Lesson, ta: ta as LessonText, si: si as LessonText }}
      quiz={quiz as Quiz}
      levelLessons={level1}
    />
  );
}
