'use client';

import type { ReactNode } from 'react';
import Navbar from '@/components/home/Navbar';
import { useApp, useT } from '@/components/Providers';
import { gameStyles as g } from '@/components/games/GameParts';
import { COURSE_HREF, findLesson, lessonHref, level1 } from '@/lib/course';
import { lessonStatusBySlug, nextUnfinished, useProgress } from '@/lib/progress';
import styles from './LockGate.module.css';

type Props = {
  /** The lesson this page belongs to (a lesson page, or the lesson whose game this is). */
  slug: string;
  kind: 'lesson' | 'game';
  /** Lesson pages draw their own Navbar, so the locked screen must draw one too. */
  withNavbar?: boolean;
  children: ReactNode;
};

// Guards a lesson or game page typed straight into the address bar.
// Locked (by the rule in lib/progress.ts) → a friendly locked screen instead of the page.
// Progress lives in localStorage: until it has been read, the page is in the HTML
// (for search engines and anchor links) but invisible, so a locked lesson never flashes.
export default function LockGate({ slug, kind, withNavbar = false, children }: Props) {
  const { done, unlockAll, ready } = useProgress();

  if (!ready || lessonStatusBySlug(done, slug, unlockAll) !== 'locked') {
    return <div style={ready ? undefined : { visibility: 'hidden' }}>{children}</div>;
  }

  return (
    <>
      {withNavbar && <Navbar />}
      <main>
        <LockedScreen slug={slug} kind={kind} done={done} />
      </main>
    </>
  );
}

function LockedScreen({ slug, kind, done }: { slug: string; kind: 'lesson' | 'game'; done: string[] }) {
  const t = useT().lesson;
  const { lang } = useApp();
  const { lesson } = findLesson(slug);
  // Lessons open in order, so the next unfinished lesson is the one they can open now.
  const canOpen = nextUnfinished(done) ?? level1[0];

  return (
    <div className={`container ${g.wrap}`}>
      <section className={`card3d ${g.end}`} aria-labelledby="locked-title">
        <div className={`${g.endIcon} ${styles.icon}`} aria-hidden="true">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" />
          </svg>
        </div>
        <p className={styles.kicker}>{t.lessonOf(lesson.number, level1.length)} · {lesson.title[lang]}</p>
        <h1 className={g.endTitle} id="locked-title">{kind === 'game' ? t.lockedGameTitle : t.lockedLessonTitle}</h1>
        <p className={styles.first}>{t.lockedFirst(canOpen.number, canOpen.title[lang])}</p>
        <p className={g.endText}>{t.lockedRule}</p>
        <div className={g.endButtons}>
          <a href={lessonHref(canOpen.slug)} className="btn btn-primary btn-lg">{t.goToLesson(canOpen.number)} →</a>
          <a href={COURSE_HREF} className="btn btn-lg">{t.toCourse}</a>
        </div>
      </section>
    </div>
  );
}
