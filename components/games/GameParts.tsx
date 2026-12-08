'use client';

// Pieces shared by every game: header, hearts, status line, win and lose screens.
// A game component only draws its own board and calls completeGame() on a win.
import type { ReactNode } from 'react';
import { useApp, useT } from '@/components/Providers';
import type { Lang } from '@/lib/i18n';
import { findLesson, lessonDoneId, lessonHref, nextHref } from '@/lib/course';
import { rewardOnce } from '@/lib/progress';
import styles from './Game.module.css';

/** Text that every game.json has, per language. */
export type GameText = {
  title: string;
  intro: string;
  /** Win screen title. Falls back to a generic one. */
  win?: string;
  /** Lose screen hint. Falls back to a generic one. */
  lose?: string;
};

/** Fields every game.json has. */
export type GameBase = {
  lessonSlug: string;
  xp: number;
  lives: number;
  /** Short reminders shown on the win screen (code, so not translated). */
  remember?: string[];
  text: Record<Lang, GameText>;
};

/** A text that is the same in every language (code) or translated per language. */
export type MaybeLocalized = string | Record<Lang, string>;

export function useLocalized() {
  const { lang } = useApp();
  return (v: MaybeLocalized) => (typeof v === 'string' ? v : v[lang] ?? v.en);
}

export type Status = { kind: 'info' | 'ok' | 'bad'; text: string };

/** Mark the lesson done and give the game's XP (only the first time). Returns true if XP was given now. */
export function completeGame(lessonSlug: string, xp: number) {
  rewardOnce(lessonDoneId(lessonSlug), 0);
  return rewardOnce(`game:cpp:${lessonSlug}`, xp);
}

export function GameFrame({ text, side, children }: { text: GameText; side?: ReactNode; children: ReactNode }) {
  return (
    <div className={`container ${styles.wrap}`}>
      <div className={styles.head}>
        <div>
          <h1 className={styles.title}>{text.title}</h1>
          <p className={styles.intro}>{text.intro}</p>
        </div>
        {side && <div className={styles.headSide}>{side}</div>}
      </div>
      {children}
    </div>
  );
}

export function RoundPill({ n, total }: { n: number; total: number }) {
  const t = useT().game;
  return <span className="pill pill-lav">{t.roundOf(n, total)}</span>;
}

export function Hearts({ lives, total }: { lives: number; total: number }) {
  const t = useT().game;
  return (
    <div className={styles.hearts} role="img" aria-label={t.lives(lives, total)}>
      {Array.from({ length: total }, (_, i) => (
        <svg key={`${i}-${i < lives}`} width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"
          className={i < lives ? styles.heart : `${styles.heartLost} ${styles.heartPop}`}>
          <path fill="currentColor" d="M12 21s-7.5-4.7-9.6-9.5C.9 7.9 3.3 4 7 4c2.1 0 3.6 1.1 5 3 1.4-1.9 2.9-3 5-3 3.7 0 6.1 3.9 4.6 7.5C19.5 16.3 12 21 12 21z" />
        </svg>
      ))}
    </div>
  );
}

export function StatusLine({ status, fallback }: { status: Status; fallback: string }) {
  const cls = status.kind === 'ok' ? styles.statusOk : status.kind === 'bad' ? styles.statusBad : '';
  return <p className={`${styles.status} ${cls}`} aria-live="polite">{status.text || fallback}</p>;
}

type WinProps = {
  lessonSlug: string;
  xp: number;
  xpEarned: boolean | null;
  title?: string;
  remember?: string[];
  onReplay: () => void;
};

export function WinScreen({ lessonSlug, xp, xpEarned, title, remember, onReplay }: WinProps) {
  const t = useT().game;
  const number = findLesson(lessonSlug)?.lesson.number;
  return (
    <section className={`card3d ${styles.end}`} aria-live="polite">
      <div className={styles.endIcon}>
        <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3" />
        </svg>
      </div>
      <h2 className={styles.endTitle}>{title ?? t.winGeneric}</h2>
      <p className={styles.endLine}>
        {number && <><span>{t.winLine(number)}</span><span aria-hidden="true">·</span></>}
        <span className="pill pill-yellow">{xpEarned ? t.xpEarned(xp) : t.xpAlready}</span>
      </p>
      {remember && remember.length > 0 ? (
        <>
          <p className={styles.remember}>{t.remember}</p>
          <ul className={styles.summary}>{remember.map(r => <li key={r}>{r}</li>)}</ul>
        </>
      ) : <div style={{ height: 8 }} />}
      <div className={styles.endButtons}>
        <button type="button" className="btn btn-lg" onClick={onReplay}>↺ {t.playAgain}</button>
        <a href={nextHref(lessonSlug)} className="btn btn-primary btn-lg">{t.continue} →</a>
      </div>
    </section>
  );
}

export function LoseScreen({ lessonSlug, line, onReplay }: { lessonSlug: string; line?: string; onReplay: () => void }) {
  const t = useT().game;
  return (
    <section className={`card3d ${styles.end}`} aria-live="polite">
      <div className={`${styles.endIcon} ${styles.endIconLose}`}>
        <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M12 21s-7.5-4.7-9.6-9.5C.9 7.9 3.3 4 7 4c2.1 0 3.6 1.1 5 3 1.4-1.9 2.9-3 5-3 3.7 0 6.1 3.9 4.6 7.5C19.5 16.3 12 21 12 21zM9 9l6 6M15 9l-6 6" />
        </svg>
      </div>
      <h2 className={styles.endTitle}>{t.loseTitle}</h2>
      <p className={styles.endText}>{line ?? t.loseGeneric}</p>
      <div className={styles.endButtons}>
        <button type="button" className="btn btn-primary btn-lg" onClick={onReplay}>↺ {t.playAgain}</button>
        <a href={lessonHref(lessonSlug)} className="btn btn-lg">{t.backToLesson}</a>
      </div>
    </section>
  );
}

export { styles as gameStyles };
