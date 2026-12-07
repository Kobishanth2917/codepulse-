'use client';

// XP and progress saved in the browser (localStorage).
// Later this moves to Supabase; keep every read/write going through here.
import { useEffect, useState } from 'react';

const XP_KEY = 'cp-xp';
const DONE_KEY = 'cp-done';
const EVENT = 'cp-progress';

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
  const [state, setState] = useState<{ xp: number; done: string[] }>({ xp: 0, done: [] });
  useEffect(() => {
    const update = () => setState({ xp: getXp(), done: getDone() });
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
