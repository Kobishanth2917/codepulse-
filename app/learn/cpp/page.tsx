import type { Metadata } from 'next';
import Navbar from '@/components/home/Navbar';
import CoursesView from '@/components/courses/CoursesView';

export const metadata: Metadata = {
  title: 'The C++ course – CodePulse',
  description: '10 levels of C++, from your first program to the STL. Start with Level 1: Getting Started.',
};

export default function CoursesPage() {
  return (
    <>
      <Navbar />
      <main>
        <CoursesView />
      </main>
    </>
  );
}
