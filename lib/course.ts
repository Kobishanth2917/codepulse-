// The C++ course outline. Lesson titles per language.
import type { Lang } from '@/lib/i18n';

export type LessonInfo = {
  number: number;
  slug: string;
  title: Record<Lang, string>;
  /** Page link, only for lessons that are built. */
  href?: string;
};

// TODO: native speaker review (ta and si titles below)
export const level1: LessonInfo[] = [
  { number: 1, slug: 'what-is-programming', title: { en: 'What is programming?', ta: 'Programming என்றால் என்ன?', si: 'Programming යනු කුමක්ද?' } },
  { number: 2, slug: 'first-program', title: { en: 'Your first C++ program', ta: 'உங்கள் முதல் C++ program', si: 'ඔබේ පළමු C++ program එක' } },
  { number: 3, slug: 'cout', title: { en: 'Output with cout', ta: 'cout மூலம் output', si: 'cout සමඟ output' } },
  { number: 4, slug: 'comments', title: { en: 'Comments', ta: 'Comments', si: 'Comments' } },
  { number: 5, slug: 'variables', href: '/learn/cpp/variables/', title: { en: 'Variables', ta: 'Variables', si: 'Variables' } },
  { number: 6, slug: 'data-types', title: { en: 'Data types', ta: 'Data types', si: 'Data types' } },
  { number: 7, slug: 'cin', title: { en: 'Input with cin', ta: 'cin மூலம் input', si: 'cin සමඟ input' } },
  { number: 8, slug: 'constants', title: { en: 'Constants', ta: 'Constants', si: 'Constants' } },
  { number: 9, slug: 'type-conversion', title: { en: 'Type conversion', ta: 'Type conversion', si: 'Type conversion' } },
];
