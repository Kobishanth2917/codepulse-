'use client';

import { useApp, useT } from '@/components/Providers';
import { COURSE_HREF, findLesson, lessonHref } from '@/lib/course';
import styles from './Lesson.module.css';

// "Previous lesson" / "Next lesson" at the bottom of every lesson.
// After the last lesson, "next" goes to the course page.
export default function LessonNav({ slug }: { slug: string }) {
  const t = useT().lesson;
  const { lang } = useApp();
  const { prev, next } = findLesson(slug);

  return (
    <nav className={styles.lessonNav} aria-label={t.lessonNavLabel}>
      {prev ? (
        <a href={lessonHref(prev.slug)} className={`btn ${styles.navBtn}`}>
          <span className={styles.navKicker}>← {t.prevLesson}</span>
          <span className={styles.navTitle}>{prev.number}. {prev.title[lang]}</span>
        </a>
      ) : <span />}
      {next ? (
        <a href={lessonHref(next.slug)} className={`btn btn-primary ${styles.navBtn} ${styles.navNext}`}>
          <span className={styles.navKicker}>{t.nextLesson} →</span>
          <span className={styles.navTitle}>{next.number}. {next.title[lang]}</span>
        </a>
      ) : (
        <a href={COURSE_HREF} className={`btn btn-primary ${styles.navBtn} ${styles.navNext}`}>
          <span className={styles.navKicker}>{t.allLessons} →</span>
        </a>
      )}
    </nav>
  );
}
