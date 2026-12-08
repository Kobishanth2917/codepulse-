import type { Metadata } from 'next';
import Navbar from '@/components/home/Navbar';
import BugHunt from '@/components/games/BugHunt';
import CodeOrder from '@/components/games/CodeOrder';
import MemoryBuilder from '@/components/games/MemoryBuilder';
import PredictOutput from '@/components/games/PredictOutput';
import SortMatch from '@/components/games/SortMatch';
import StepTracer from '@/components/games/StepTracer';
import LockGate from '@/components/lesson/LockGate';
import { games, gameTypeNames, type AnyGame } from '@/lib/games';

type Props = { params: Promise<{ game: string }> };

// Only the games in lib/games.ts exist; any other /play/... URL is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(games).map(game => ({ game }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const game = games[(await params).game];
  return {
    title: `${game.text.en.title} – ${gameTypeNames[game.type]} game – CodePulse`,
    description: game.text.en.intro,
  };
}

function GameBoard({ game }: { game: AnyGame }) {
  switch (game.type) {
    case 'memory-builder': return <MemoryBuilder game={game} />;
    case 'code-order': return <CodeOrder game={game} />;
    case 'bug-hunt': return <BugHunt game={game} />;
    case 'predict-output': return <PredictOutput game={game} />;
    case 'sort-match': return <SortMatch game={game} />;
    case 'step-tracer': return <StepTracer game={game} />;
  }
}

export default async function PlayPage({ params }: Props) {
  const game = games[(await params).game];
  return (
    <>
      <Navbar />
      {/* A game opens with its lesson: if the lesson is locked, so is the game. */}
      <LockGate slug={game.lessonSlug} kind="game">
        <main>
          <GameBoard game={game} />
        </main>
      </LockGate>
    </>
  );
}
