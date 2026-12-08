'use client';

import { useState } from 'react';
import { useApp, useT } from '@/components/Providers';
import {
  completeGame, GameFrame, gameStyles as g, Hearts, LoseScreen, RoundPill, StatusLine, useLocalized, WinScreen,
  type GameBase, type MaybeLocalized, type Status,
} from './GameParts';
import styles from './SortMatch.module.css';

// ---- Puzzle file shape (content/cpp/<lesson>/game.json, type "sort-match") ----
export type SortMatchGame = GameBase & {
  type: 'sort-match';
  rounds: {
    prompt: MaybeLocalized;
    /** Show the items in the code font. */
    code?: boolean;
    buckets: { id: string; label: MaybeLocalized }[];
    /** Shown one at a time, in this order. */
    items: { text: MaybeLocalized; bucket: string; why?: MaybeLocalized }[];
  }[];
};

export default function SortMatch({ game }: { game: SortMatchGame }) {
  const t = useT().game;
  const { lang } = useApp();
  const text = game.text[lang];
  const L = useLocalized();

  const [roundIdx, setRoundIdx] = useState(0);
  // How many items of this round are sorted. Items come one at a time, in order.
  const [sorted, setSorted] = useState(0);
  const [wrongBucket, setWrongBucket] = useState<string | null>(null);
  const [lives, setLives] = useState(game.lives);
  const [status, setStatus] = useState<Status>({ kind: 'info', text: '' });
  const [won, setWon] = useState(false);
  const [xpEarned, setXpEarned] = useState<boolean | null>(null);

  const round = game.rounds[roundIdx];
  const item = round.items[sorted];
  const roundDone = sorted === round.items.length;
  const lastRound = roundIdx === game.rounds.length - 1;
  const lost = lives === 0;

  function startRound(i: number) {
    setRoundIdx(i);
    setSorted(0);
    setWrongBucket(null);
    setStatus({ kind: 'info', text: '' });
  }

  function reset() {
    setLives(game.lives);
    setWon(false);
    setXpEarned(null);
    startRound(0);
  }

  function drop(bucket: string) {
    if (!item) return;
    const why = item.why ? ` ${L(item.why)}` : '';
    if (bucket === item.bucket) {
      setSorted(n => n + 1);
      setWrongBucket(null);
      setStatus({ kind: 'ok', text: `${t.right}${why}` });
    } else {
      setLives(l => l - 1);
      setWrongBucket(bucket);
      setStatus({ kind: 'bad', text: t.sortWrong });
    }
  }

  function next() {
    if (lastRound) {
      setXpEarned(completeGame(game.lessonSlug, game.xp));
      setWon(true);
    } else {
      startRound(roundIdx + 1);
    }
  }

  const side = !won && (
    <>
      <RoundPill n={roundIdx + 1} total={game.rounds.length} />
      <Hearts lives={lives} total={game.lives} />
    </>
  );

  return (
    <GameFrame text={text} side={side}>
      {won ? (
        <WinScreen lessonSlug={game.lessonSlug} xp={game.xp} xpEarned={xpEarned} title={text.win} remember={game.remember} onReplay={reset} />
      ) : lost ? (
        <LoseScreen lessonSlug={game.lessonSlug} line={text.lose} onReplay={reset} />
      ) : (
        <section className={`card3d ${g.panel} ${styles.board}`} aria-labelledby="sm-prompt">
          <h2 className={styles.prompt} id="sm-prompt">{L(round.prompt)}</h2>

          <div className={styles.current} aria-live="polite">
            {item ? (
              <>
                <span className={g.label}>{t.sortCount(sorted + 1, round.items.length)}</span>
                <span key={`${roundIdx}-${sorted}`} className={`${styles.item} ${round.code ? styles.code : ''}`}>{L(item.text)}</span>
              </>
            ) : (
              <span className={styles.allDone}>{t.sortDone}</span>
            )}
          </div>
          <StatusLine status={status} fallback={t.sortStart} />

          <div className={styles.buckets} style={{ gridTemplateColumns: `repeat(${round.buckets.length}, minmax(0, 1fr))` }}
            data-many={round.buckets.length > 2 || undefined}>
            {round.buckets.map(b => {
              const inside = round.items.slice(0, sorted).filter(x => x.bucket === b.id);
              return (
                <div key={b.id} className={styles.bucket}>
                  <button type="button" className={`btn ${styles.bucketBtn} ${wrongBucket === b.id ? styles.wrong : ''}`}
                    aria-disabled={!item} aria-label={t.sortInto(L(b.label))} onClick={() => drop(b.id)}>
                    {L(b.label)}
                  </button>
                  <ul className={styles.bucketList}>
                    {inside.map((x, i) => (
                      <li key={i} className={round.code ? styles.code : ''}>{L(x.text)}</li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>

          {roundDone && (
            <div className={g.roundFoot}>
              <button type="button" className="btn btn-primary btn-lg" onClick={next} autoFocus>
                {lastRound ? t.continue : t.nextRound} →
              </button>
            </div>
          )}
        </section>
      )}
    </GameFrame>
  );
}
