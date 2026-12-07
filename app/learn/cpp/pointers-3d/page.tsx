import type { Metadata } from 'next';
import Navbar from '@/components/home/Navbar';
import Pointers3D, { type PointersContent } from '@/components/scene/Pointers3D';
import en from '@/content/cpp/pointers-3d/en.json';
import ta from '@/content/cpp/pointers-3d/ta.json';
import si from '@/content/cpp/pointers-3d/si.json';

export const metadata: Metadata = {
  title: 'Pointers in 3D – CodePulse',
  description: 'Step through C++ pointer code and watch a 3D RAM stick: values, addresses and a pointer arrow.',
};

export default function Pointers3DPage() {
  return (
    <>
      <Navbar />
      <main>
        <Pointers3D content={{ en: en as PointersContent, ta, si }} />
      </main>
    </>
  );
}
