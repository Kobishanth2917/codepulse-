import Navbar from '@/components/home/Navbar';
import Hero from '@/components/home/Hero';
import { Certificate, Features, Footer, Games, Languages, LearningPath, Levels } from '@/components/home/Sections';

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <LearningPath />
        <Features />
        <Levels />
        <Games />
        <Languages />
        <Certificate />
      </main>
      <Footer />
    </>
  );
}
