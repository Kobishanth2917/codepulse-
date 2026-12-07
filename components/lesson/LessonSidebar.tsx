'use client';

import { useEffect, useRef } from 'react';
import { useApp, useT } from '@/components/Providers';
import type { LessonInfo } from '@/lib/course';
import styles from './Lesson.module.css';

type Props = { level: number; lessons: LessonInfo[]; current: number };

// Lessons before `current` are done, `current` is open, later ones are locked.
// (Mock progress for now; later it comes from the learner's saved progress.)
export default function LessonSidebar({ level, lessons, current }: Props) {
  const t = useT().lesson;
  const { lang } = useApp();
  const done = current - 1;
  const total = lessons.length;
  const ref = useRef<HTMLDetailsElement>(null);

  // Open on desktop, collapsed on phones so the lesson comes first.
  useEffect(() => {
    if (ref.current) ref.current.open = window.matchMedia('(min-width: 901px)').matches;
  }, []);

  return (
    <aside className={`card3d ${styles.sidebar}`} aria-label={t.levelName(level)}>
      <details ref={ref} open>
        <summary className={styles.sidebarSummary}>
          <span>{t.levelName(level)}</span>
          <svg className={styles.chevron} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
        </summary>

        <p className={styles.progressText}>{t.lessonsDone(done, total)}</p>
        <div className={styles.track} role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} aria-label={t.lessonsDone(done, total)}>
          <div className={styles.fill} style={{ width: `${(done / total) * 100}%` }} />
        </div>

        <ol className={styles.lessonList}>
          {lessons.map(l => {
            const state = l.number < current ? 'done' : l.number === current ? 'current' : 'locked';
            const label = state === 'done' ? t.done : state === 'current' ? t.current : t.locked;
            return (
              <li key={l.slug} className={styles.lessonItem} data-state={state} aria-current={state === 'current' ? 'step' : undefined}>
                <span className={styles.lessonNum} aria-hidden="true">
                  {state === 'done' ? '✓' : l.number}
                </span>
                <span style={{ flex: 1 }}>
                  {l.title[lang]}
                  <span className="sr-only">: {label}</span>
                </span>
                {state === 'locked' && <LockIcon />}
              </li>
            );
          })}
        </ol>

        <p className={styles.boss}>
          <LockIcon />
          {t.boss}
        </p>
      </details>
    </aside>
  );
}

function LockIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: 'none' }}>
      <rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}
