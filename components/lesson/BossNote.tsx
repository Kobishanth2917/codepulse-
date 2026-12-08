'use client';

import { useT } from '@/components/Providers';
import { BOSS_HREF } from '@/lib/course';
import { bossStatus, LESSON_LOCKING, useProgress } from '@/lib/progress';
import styles from './BossNote.module.css';

// The boss battle line under the Level 1 lesson list (Courses page and lesson sidebar).
// Locked until all 9 lessons are done; then a link to the battle.
export default function BossNote({ className }: { className: string }) {
  const t = useT().lesson;
  const { done, unlockAll } = useProgress();
  const status = bossStatus(done, unlockAll);

  if (status === 'locked') {
    return (
      <p className={className}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" style={{ flex: 'none' }}>
          <rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" />
        </svg>
        {t.boss}
      </p>
    );
  }
  return (
    <a href={BOSS_HREF} className={`${className} ${styles.link} ${status === 'beaten' ? styles.beaten : styles.open}`}>
      <span aria-hidden="true" className={styles.icon}>{status === 'beaten' ? '🏆' : '⚔️'}</span>
      <span>{status === 'beaten' ? t.bossBeaten : LESSON_LOCKING ? t.bossOpen : t.bossTest} →</span>
    </a>
  );
}
