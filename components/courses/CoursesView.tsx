'use client';

import { useApp, useT } from '@/components/Providers';
import { lessonHref, level1 } from '@/lib/course';
import { levels } from '@/lib/i18n';
import { lessonStatuses, useProgress } from '@/lib/progress';
import BossNote from '@/components/lesson/BossNote';
import styles from './Courses.module.css';

// /learn/cpp/: Level 1 lists its 9 lessons (done / open / locked from the
// progress saved in this browser). Levels 2–10 are "Coming soon".
export default function CoursesView() {
  const t = useT();
  const c = t.courses;
  const { lang } = useApp();
  const { done: doneIds, unlockAll } = useProgress();
  const statuses = lessonStatuses(doneIds, unlockAll);
  const nextIdx = statuses.indexOf('open'); // the next lesson to do
  const doneCount = statuses.filter(s => s === 'done').length;
  const [level1Name] = levels[0];

  return (
    <div className={`container ${styles.wrap}`}>
      <h1 className={styles.h1}>{c.title}</h1>
      <p className={styles.sub}>{c.sub}</p>

      {/* Level 1 */}
      <section className={`card3d ${styles.level1}`} aria-labelledby="level-1">
        <div className={styles.levelHead}>
          <h2 className={styles.levelTitle} id="level-1">{c.levelTitle(1, level1Name)}</h2>
          <span className={styles.meta}>{t.lesson.lessonsDone(doneCount, level1.length)}</span>
        </div>
        <div className={styles.track} role="progressbar" aria-valuemin={0} aria-valuemax={level1.length} aria-valuenow={doneCount} aria-label={t.lesson.lessonsDone(doneCount, level1.length)}>
          <div className={styles.fill} style={{ width: `${(doneCount / level1.length) * 100}%` }} />
        </div>

        <ol className={styles.lessons}>
          {level1.map((l, i) => {
            const status = statuses[i];
            const inner = (
              <>
                <span className={styles.num} aria-hidden="true">{status === 'done' ? '✓' : l.number}</span>
                <span className={styles.lessonTitle}>
                  <span className="sr-only">{t.lesson.lessonOf(l.number, level1.length)}: </span>
                  {l.title[lang]}
                </span>
                {status === 'locked' ? (
                  <span className={styles.action}><LockIcon /> <span className="sr-only">{t.lesson.locked}</span></span>
                ) : (
                  <span className={styles.action}>{status === 'done' ? `✓ ${c.review}` : `${c.start} →`}</span>
                )}
              </>
            );
            return (
              <li key={l.slug}>
                {status === 'locked'
                  ? <span className={styles.lesson} data-state="locked" aria-disabled="true" title={t.lesson.unlockHint(l.number - 1)}>
                      {inner}<span className="sr-only">. {t.lesson.unlockHint(l.number - 1)}</span>
                    </span>
                  : <a href={lessonHref(l.slug)} className={styles.lesson} data-state={i === nextIdx ? 'next' : status}>{inner}</a>}
              </li>
            );
          })}
        </ol>
        <BossNote className={styles.boss} />
      </section>

      {/* Levels 2–10: no lessons yet. Flat "Coming soon" cards, not links (only Level 6's 3D preview is a link). */}
      <ul className={styles.grid}>
        {levels.slice(1).map(([name, count], i) => {
          const n = i + 2;
          const star = n === 6;
          return (
            <li key={name} className={`${styles.levelCard} ${star ? styles.levelCardStar : ''}`}>
              <p className={styles.cardNum}>{t.level(n, count)}</p>
              <h2 className={styles.cardName}>{name}</h2>
              {star && <p style={{ margin: 0, fontSize: 13, color: 'var(--pink-text)', fontWeight: 600 }}>{t.signature}</p>}
              <p className={styles.soonNote}>{c.soonNote}</p>
              <div className={styles.cardFoot}>
                <span className={styles.soonPill}><span aria-hidden="true">🛠️</span> {c.comingSoon}</span>
                {star && <a href="/learn/cpp/pointers-3d/" className={styles.previewLink}>{c.preview3d} →</a>}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function LockIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: 'none', verticalAlign: '-2px' }}>
      <rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}
