'use client';

// XP and progress saved in the browser (localStorage).
// Later this moves to Supabase; keep every read/write going through here.
import { useEffect, useState } from 'react';
import { BOSS_DONE_ID, lessonDoneId, level1 } from '@/lib/course';

const XP_KEY = 'cp-xp';
const DONE_KEY = 'cp-done';
const EVENT = 'cp-progress';

// ---------- Dev-only "unlock everything" (for testing) ----------
// Next.js replaces process.env.NODE_ENV when it builds, so on the live site
// (npm run build) DEV is the constant false and this switch does nothing.
const DEV = process.env.NODE_ENV === 'development';
const UNLOCK_KEY = 'cp-dev-unlock-all';

/** True only in `npm run dev` after ?unlockAll=1 or the "Unlock all (dev)" button. */
export function devUnlockAll(): boolean {
  if (!DEV) return false;
  try { return localStorage.getItem(UNLOCK_KEY) === '1'; } catch { return false; }
}

export function setDevUnlockAll(on: boolean) {
  if (!DEV) return;
  try {
    if (on) localStorage.setItem(UNLOCK_KEY, '1');
    else localStorage.removeItem(UNLOCK_KEY);
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

/** In dev, ?unlockAll=1 turns the switch on and ?unlockAll=0 turns it off. */
function readUnlockParam() {
  if (!DEV) return;
  const v = new URLSearchParams(window.location.search).get('unlockAll');
  if (v === '1' || v === '0') {
    try {
      if (v === '1') localStorage.setItem(UNLOCK_KEY, '1');
      else localStorage.removeItem(UNLOCK_KEY);
    } catch {}
  }
}

export function getXp(): number {
  try {
    const n = Number(localStorage.getItem(XP_KEY));
    return Number.isFinite(n) && n > 0 ? n : 0;
  } catch {
    return 0;
  }
}

export function addXp(amount: number) {
  try {
    localStorage.setItem(XP_KEY, String(getXp() + amount));
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

function getDone(): string[] {
  try {
    const list = JSON.parse(localStorage.getItem(DONE_KEY) || '[]');
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

/** Has this reward (e.g. 'quiz:variables:int-size') already been given? */
export function isDone(id: string) {
  return getDone().includes(id);
}

/**
 * Give XP once for a reward id. Returns true if XP was added,
 * false if the learner already got it before.
 */
export function rewardOnce(id: string, xp: number): boolean {
  if (isDone(id)) return false;
  try {
    localStorage.setItem(DONE_KEY, JSON.stringify([...getDone(), id]));
  } catch {}
  addXp(xp);
  return true;
}

/** Current XP, updated live when any part of the page adds XP. */
export function useXp() {
  return useProgress().xp;
}

/**
 * XP plus the list of finished reward ids (e.g. 'quiz:variables:int-size',
 * 'game:cpp:variables', 'lesson:cpp:variables'), updated live.
 */
export function useProgress() {
  // ready = false until localStorage has been read (first render on the server and in the browser).
  const [state, setState] = useState<{ xp: number; done: string[]; unlockAll: boolean; ready: boolean }>(
    { xp: 0, done: [], unlockAll: false, ready: false },
  );
  useEffect(() => {
    readUnlockParam();
    const update = () => setState({ xp: getXp(), done: getDone(), unlockAll: devUnlockAll(), ready: true });
    update();
    window.addEventListener(EVENT, update);
    window.addEventListener('storage', update);
    return () => {
      window.removeEventListener(EVENT, update);
      window.removeEventListener('storage', update);
    };
  }, []);
  return state;
}

// ---------- Lesson locking: THE one rule every page uses ----------

/**
 * Turn lesson locking on or off for the whole site.
 * false (testing with students): every lesson, game and the boss battle are open.
 * true: lessons open one at a time (rule below), and locked pages show a locked screen.
 */
export const LESSON_LOCKING = false;

export type LessonStatus = 'done' | 'open' | 'locked';

/**
 * The unlock rule.
 * - A lesson is "done" when its game has been won (completeGame() saves 'lesson:cpp:<slug>').
 * - Lesson 1 is always open.
 * - Lesson N is open only when lesson N-1 is done.
 * - unlockAll (dev only) opens every lesson.
 */
export function lessonStatus(doneIds: string[], index: number, unlockAll = false): LessonStatus {
  if (doneIds.includes(lessonDoneId(level1[index].slug))) return 'done';
  if (!LESSON_LOCKING || unlockAll || index === 0 || doneIds.includes(lessonDoneId(level1[index - 1].slug))) return 'open';
  return 'locked';
}

/** Status of every Level 1 lesson, in order. */
export function lessonStatuses(doneIds: string[], unlockAll = false): LessonStatus[] {
  return level1.map((_, i) => lessonStatus(doneIds, i, unlockAll));
}

/** Status of one lesson by slug ('locked' for an unknown slug). */
export function lessonStatusBySlug(doneIds: string[], slug: string, unlockAll = false): LessonStatus {
  const i = level1.findIndex(l => l.slug === slug);
  return i < 0 ? 'locked' : lessonStatus(doneIds, i, unlockAll);
}

/** The learner's next unfinished lesson: the one they can open now (undefined when all are done). */
export function nextUnfinished(doneIds: string[]) {
  return level1.find(l => !doneIds.includes(lessonDoneId(l.slug)));
}

export type BossStatus = 'locked' | 'open' | 'beaten';

/** The boss opens when every Level 1 lesson is done. */
export function bossStatus(doneIds: string[], unlockAll = false): BossStatus {
  if (doneIds.includes(BOSS_DONE_ID)) return 'beaten';
  if (!LESSON_LOCKING || unlockAll) return 'open';
  return lessonStatuses(doneIds).every(s => s === 'done') ? 'open' : 'locked';
}
