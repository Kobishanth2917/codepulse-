'use client';

import Navbar from '@/components/home/Navbar';
import { useApp, useT } from '@/components/Providers';
import { findLesson, level1, lessonHref } from '@/lib/course';
import LessonNav from './LessonNav';
import LessonSidebar from './LessonSidebar';
import styles from './Lesson.module.css';

// Shown for a Level 1 lesson whose content files don't exist yet,
// so every lesson URL works (no 404) while the course is being written.
export default function LessonComingSoon({ slug }: { slug: string }) {
  const t = useT().lesson;
  const c = useT().courses;
  const { lang } = useApp();
  const { lesson } = findLesson(slug);

  return (
    <>
      <Navbar />
      <div className={`container ${styles.layout}`}>
        <LessonSidebar level={1} lessons={level1} currentSlug={slug} />
        <main>
          <p className={styles.crumb}>{t.levelName(1)} · {t.lessonOf(lesson.number, level1.length)}</p>
          <div className={styles.headerRow}>
            <h1 className={styles.h1}>{lesson.title[lang]}</h1>
          </div>

          <section className={`card3d ${styles.soon}`} aria-labelledby="soon-title">
            <div className={styles.soonIcon} aria-hidden="true">🛠️</div>
            <h2 id="soon-title">{t.soonTitle}</h2>
            <p>{t.soonBody}</p>
            <div className={styles.soonLinks}>
              <a href={lessonHref('variables')} className="btn btn-primary">{t.soonTryVariables}</a>
              <a href="/learn/cpp/pointers-3d/" className="btn">{c.preview3d}</a>
            </div>
          </section>

          <LessonNav slug={slug} />
        </main>
      </div>
    </>
  );
}
