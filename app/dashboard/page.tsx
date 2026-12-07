import type { Metadata } from 'next';
import Navbar from '@/components/home/Navbar';
import Dashboard from '@/components/dashboard/Dashboard';

export const metadata: Metadata = {
  title: 'Dashboard – CodePulse',
  description: 'Your XP, streak, levels, badges, daily missions and class leaderboard.',
};

export default function DashboardPage() {
  return (
    <>
      <Navbar />
      <main>
        <Dashboard />
      </main>
    </>
  );
}
