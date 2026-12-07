// Mock learner data for the dashboard. No backend yet.
// Later this comes from Supabase. Real progress made in the browser
// (quiz XP, Box It) is ADDED on top of these numbers (see app/dashboard).
import type { Lang } from '@/lib/i18n';

type Text = Record<Lang, string>;

export const learner = {
  name: 'Nila',
  streakDays: 5,
  /** XP earned in lessons 1–4 before this browser started saving XP. */
  baseXp: 340,
  /** Lessons finished before lesson 5 (lessons 1–4). */
  lessonsDone: 4,
  totalLessons: 70,
  currentLevel: 1,
};

// Badges. `earned: false` means locked.
// TODO: native speaker review (ta and si badge text below)
export const badges: { id: string; icon: string; earned: boolean; title: Text; how: Text }[] = [
  { id: 'first-steps', icon: '👣', earned: true,
    title: { en: 'First Steps', ta: 'முதல் அடிகள்', si: 'පළමු පියවර' },
    how: { en: 'Finished your first lesson', ta: 'உங்கள் முதல் பாடத்தை முடித்தீர்கள்', si: 'ඔබේ පළමු පාඩම අවසන් කළා' } },
  { id: 'hello-world', icon: '👋', earned: true,
    title: { en: 'Hello, World!', ta: 'Hello, World!', si: 'Hello, World!' },
    how: { en: 'Ran your first C++ program', ta: 'உங்கள் முதல் C++ program-ஐ இயக்கினீர்கள்', si: 'ඔබේ පළමු C++ program එක ධාවනය කළා' } },
  { id: 'three-day', icon: '🔥', earned: true,
    title: { en: '3-Day Streak', ta: '3 நாள் streak', si: 'දින 3 streak' },
    how: { en: 'Learned 3 days in a row', ta: 'தொடர்ந்து 3 நாட்கள் கற்றீர்கள்', si: 'දින 3ක් අඛණ්ඩව ඉගෙන ගත්තා' } },
  { id: 'level-1-boss', icon: '🏆', earned: false,
    title: { en: 'Level 1 Champion', ta: 'நிலை 1 வெற்றியாளர்', si: 'මට්ටම 1 ශූරයා' },
    how: { en: 'Beat the Level 1 boss battle', ta: 'நிலை 1 boss battle-ஐ வெல்லுங்கள்', si: 'මට්ටම 1 boss battle එක ජය ගන්න' } },
  { id: 'pointer-pro', icon: '👉', earned: false,
    title: { en: 'Pointer Pro', ta: 'Pointer நிபுணர்', si: 'Pointer ප්‍රවීණ' },
    how: { en: 'Finish Level 6: Pointers & Memory', ta: 'நிலை 6: Pointers & Memory-ஐ முடியுங்கள்', si: 'මට්ටම 6: Pointers & Memory අවසන් කරන්න' } },
  { id: 'seven-day', icon: '📅', earned: false,
    title: { en: '7-Day Streak', ta: '7 நாள் streak', si: 'දින 7 streak' },
    how: { en: 'Learn 7 days in a row', ta: 'தொடர்ந்து 7 நாட்கள் கற்றுக்கொள்ளுங்கள்', si: 'දින 7ක් අඛණ්ඩව ඉගෙන ගන්න' } },
];

// Daily missions. `measure` says which real browser progress fills the bar.
// TODO: native speaker review (ta and si mission text below)
export const missions: { id: string; measure: 'quiz' | 'game' | 'xp'; goal: number; rewardXp: number; title: Text }[] = [
  { id: 'quiz-3', measure: 'quiz', goal: 3, rewardXp: 20,
    title: { en: 'Answer 3 quiz questions right', ta: '3 quiz கேள்விகளுக்குச் சரியாகப் பதிலளியுங்கள்', si: 'Quiz ප්‍රශ්න 3කට නිවැරදිව පිළිතුරු දෙන්න' } },
  { id: 'game-1', measure: 'game', goal: 1, rewardXp: 20,
    title: { en: 'Win 1 lesson game', ta: '1 பாட game-ஐ வெல்லுங்கள்', si: 'පාඩම් game 1ක් ජය ගන්න' } },
  { id: 'xp-100', measure: 'xp', goal: 100, rewardXp: 30,
    title: { en: 'Earn 100 XP', ta: '100 XP பெறுங்கள்', si: 'XP 100ක් උපයන්න' } },
];

// Classmates for the class leaderboard. "You" is added from the learner's real XP.
export const classmates: { name: string; xp: number }[] = [
  { name: 'Kavindu', xp: 620 },
  { name: 'Tharushi', xp: 540 },
  { name: 'Arun', xp: 410 },
  { name: 'Dilini', xp: 300 },
  { name: 'Sajeevan', xp: 250 },
  { name: 'Malsha', xp: 180 },
];

export const certificate = {
  miniProjectsDone: 0,
  miniProjectsTotal: 5,
};
