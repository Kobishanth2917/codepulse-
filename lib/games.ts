// Every playable game, by the URL slug it is served at (/play/<slug>/).
// app/play/[game]/page.tsx reads this list. To add a game: write its
// content/cpp/<lesson>/game.json, import it here, and add an entry.
import type { BugHuntGame } from '@/components/games/BugHunt';
import type { CodeOrderGame } from '@/components/games/CodeOrder';
import type { MemoryBuilderGame } from '@/components/games/MemoryBuilder';
import compilePipeline from '@/content/cpp/01-what-is-cpp/game.json';
import brokenMain from '@/content/cpp/02-first-program/game.json';
import boxIt from '@/content/cpp/05-variables/game.json';

export type AnyGame = MemoryBuilderGame | CodeOrderGame | BugHuntGame;

export const games: Record<string, AnyGame> = {
  'compile-pipeline': compilePipeline as CodeOrderGame,
  'broken-main': brokenMain as BugHuntGame,
  'box-it': boxIt as MemoryBuilderGame,
};

/** English name of each game type, for page titles. */
export const gameTypeNames: Record<AnyGame['type'], string> = {
  'memory-builder': 'Memory Builder',
  'code-order': 'Code Order',
  'bug-hunt': 'Bug Hunt',
};

export const playHref = (slug: string) => `/play/${slug}/`;
