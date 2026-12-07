import type { Metadata } from 'next';
import Navbar from '@/components/home/Navbar';
import MemoryBuilder, { type MemoryBuilderGame } from '@/components/games/MemoryBuilder';
import game from '@/content/cpp/05-variables/game.json';

export const metadata: Metadata = {
  title: 'Box It – Memory Builder game – CodePulse',
  description: 'Put each C++ variable into the memory box that fits its size: char, short, int and double.',
};

export default function BoxItPage() {
  return (
    <>
      <Navbar />
      <main>
        <MemoryBuilder game={game as MemoryBuilderGame} />
      </main>
    </>
  );
}
