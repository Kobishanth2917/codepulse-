import type { Metadata } from 'next';
import Navbar from '@/components/home/Navbar';
import BossBattle, { type BossData } from '@/components/games/BossBattle';
import boss from '@/content/cpp/boss-level-1/boss.json';

export const metadata: Metadata = {
  title: 'Level 1 Boss Battle – CodePulse',
  description: 'Twelve mixed rounds from all 9 Level 1 C++ lessons. Beat the boss in 10 minutes with 3 hearts.',
};

export default function BossLevel1Page() {
  return (
    <>
      <Navbar />
      <main>
        <BossBattle boss={boss as BossData} />
      </main>
    </>
  );
}
