// The C++ course outline. Lesson titles per language.
// Lesson pages live at /learn/cpp/<slug>/ (app/learn/cpp/[slug]/page.tsx).
import type { Lang } from '@/lib/i18n';

export type LessonInfo = {
  number: number;
  slug: string;
  title: Record<Lang, string>;
};

// TODO: native speaker review (ta and si titles below)
export const level1: LessonInfo[] = [
  { number: 1, slug: 'what-is-cpp', title: { en: 'What is C++?', ta: 'C++ என்றால் என்ன?', si: 'C++ යනු කුමක්ද?' } },
  { number: 2, slug: 'first-program', title: { en: 'Your first program', ta: 'உங்கள் முதல் program', si: 'ඔබේ පළමු program එක' } },
  { number: 3, slug: 'output-cout', title: { en: 'Output with cout', ta: 'cout மூலம் output', si: 'cout සමඟ output' } },
  { number: 4, slug: 'comments', title: { en: 'Comments', ta: 'Comments', si: 'Comments' } },
  { number: 5, slug: 'variables', title: { en: 'Variables', ta: 'Variables', si: 'Variables' } },
  { number: 6, slug: 'data-types', title: { en: 'Data types', ta: 'Data types', si: 'Data types' } },
  { number: 7, slug: 'constants', title: { en: 'Constants', ta: 'Constants', si: 'Constants' } },
  { number: 8, slug: 'input-cin', title: { en: 'Input with cin', ta: 'cin மூலம் input', si: 'cin සමඟ input' } },
  { number: 9, slug: 'type-casting', title: { en: 'Type casting', ta: 'Type casting', si: 'Type casting' } },
];

export const COURSE_HREF = '/learn/cpp/';

/** The Level 1 boss battle: unlocks when all 9 lessons are done. */
export const BOSS_HREF = '/play/boss-level-1/';
/** Progress ids saved when the boss is beaten (XP reward, and the badge on the dashboard). */
export const BOSS_DONE_ID = 'boss:cpp:level-1';
export const BOSS_BADGE_ID = 'badge:level-1-boss';

export function lessonHref(slug: string) {
  return `/learn/cpp/${slug}/`;
}

export function findLesson(slug: string) {
  const i = level1.findIndex(l => l.slug === slug);
  return { lesson: level1[i], prev: level1[i - 1], next: level1[i + 1] };
}

/** Where "next" goes after a lesson: the next lesson, or the boss battle after lesson 9. */
export function nextHref(slug: string) {
  const { next } = findLesson(slug);
  return next ? lessonHref(next.slug) : BOSS_HREF;
}

/** Progress id saved in localStorage when a lesson is finished (its game is won). */
export function lessonDoneId(slug: string) {
  return `lesson:cpp:${slug}`;
}

export type LessonStatus = 'done' | 'open' | 'locked';

/**
 * Status of every Level 1 lesson from the saved progress ids.
 * A lesson is open when it is the first one, or the lesson before it is done.
 */
export function lessonStatuses(doneIds: string[]): LessonStatus[] {
  return level1.map((l, i) => {
    if (doneIds.includes(lessonDoneId(l.slug))) return 'done';
    if (i === 0 || doneIds.includes(lessonDoneId(level1[i - 1].slug))) return 'open';
    return 'locked';
  });
}

/** The learner's next unfinished lesson (undefined when all 9 are done). */
export function nextUnfinished(doneIds: string[]) {
  return level1.find(l => !doneIds.includes(lessonDoneId(l.slug)));
}

export type BossStatus = 'locked' | 'open' | 'beaten';

/** The boss is open once every Level 1 lesson is done. */
export function bossStatus(doneIds: string[]): BossStatus {
  if (doneIds.includes(BOSS_DONE_ID)) return 'beaten';
  return lessonStatuses(doneIds).every(s => s === 'done') ? 'open' : 'locked';
}
