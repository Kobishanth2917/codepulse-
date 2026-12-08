import type { Metadata } from 'next';
import LessonComingSoon from '@/components/lesson/LessonComingSoon';
import LessonView from '@/components/lesson/LessonView';
import LockGate from '@/components/lesson/LockGate';
import { findLesson, level1 } from '@/lib/course';
import { lessonContent } from '@/lib/lessons';

// One page per Level 1 lesson: /learn/cpp/what-is-cpp/, /learn/cpp/variables/, …
// Lessons with content files show the full 7-part lesson (see lib/lessons.ts);
// the others show a "being built" page. Any other slug is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return level1.map(l => ({ slug: l.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { lesson } = findLesson(slug);
  return {
    title: `${lesson.title.en} – C++ Lesson ${lesson.number} – CodePulse`,
    description: lessonContent[slug]?.content.en.what ?? `C++ Level 1, lesson ${lesson.number}: ${lesson.title.en}.`,
  };
}

export default async function LessonPage({ params }: Props) {
  const { slug } = await params;
  const bundle = lessonContent[slug];
  // Locked lessons (see lessonStatus in lib/progress.ts) show a locked screen instead.
  return (
    <LockGate slug={slug} kind="lesson" withNavbar>
      {bundle
        ? <LessonView content={bundle.content} quiz={bundle.quiz} levelLessons={level1} />
        : <LessonComingSoon slug={slug} />}
    </LockGate>
  );
}
