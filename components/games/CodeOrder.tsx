'use client';

import { useState } from 'react';
import { useApp, useT } from '@/components/Providers';
import {
  completeGame, GameFrame, gameStyles as g, Hearts, LoseScreen, RoundPill, StatusLine, useLocalized, WinScreen,
  type GameBase, type MaybeLocalized, type Status,
} from './GameParts';
import styles from './CodeOrder.module.css';

// ---- Puzzle file shape (content/cpp/<lesson>/game.json, type "code-order") ----
export type CodeOrderGame = GameBase & {
  type: 'code-order';
  rounds: {
    prompt: MaybeLocalized;
    /** Show the pieces in the code font (they are lines of C++). */
    code?: boolean;
    /** The pieces, in the CORRECT order. */
    pieces: { text: MaybeLocalized; why?: MaybeLocalized }[];
    /** The order the pieces are shown in at first (indexes into pieces). */
    shuffle: number[];
  }[];
};

/** A random order that is not already solved. */
function reshuffle(n: number) {
  for (;;) {
    const a = Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    if (n < 2 || a.some((v, i) => v !== i)) return a;
  }
}

export default function CodeOrder({ game }: { game: CodeOrderGame }) {
  const t = useT().game;
  const { lang } = useApp();
  const text = game.text[lang];
  const L = useLocalized();

  const [roundIdx, setRoundIdx] = useState(0);
  // Display order of the pieces. The first play uses the file's order (same on server and browser).
  const [order, setOrder] = useState(game.rounds[0].shuffle);
  // How many pieces are placed. Pieces are placed in the correct order, so this is also "the next piece".
  const [placed, setPlaced] = useState(0);
  const [lives, setLives] = useState(game.lives);
  const [wrong, setWrong] = useState<number | null>(null);
  const [status, setStatus] = useState<Status>({ kind: 'info', text: '' });
  const [won, setWon] = useState(false);
  const [xpEarned, setXpEarned] = useState<boolean | null>(null);

  const round = game.rounds[roundIdx];
  const roundDone = placed === round.pieces.length;
  const lastRound = roundIdx === game.rounds.length - 1;
  const lost = lives === 0;

  function startRound(i: number, random: boolean) {
    setRoundIdx(i);
    setOrder(random ? reshuffle(game.rounds[i].pieces.length) : game.rounds[i].shuffle);
    setPlaced(0);
    setWrong(null);
    setStatus({ kind: 'info', text: '' });
  }

  function reset() {
    setLives(game.lives);
    setWon(false);
    setXpEarned(null);
    startRound(0, true);
  }

  function pick(piece: number) {
    if (piece < placed || roundDone) return;
    if (piece === placed) {
      const n = placed + 1;
      setPlaced(n);
      setWrong(null);
      const why = round.pieces[piece].why;
      const done = n === round.pieces.length;
      const prefix = done ? t.orderDone : '';
      setStatus({ kind: 'ok', text: [prefix, why ? L(why) : t.orderNext(n + 1)].filter(Boolean).join(' ') });
    } else {
      setLives(l => l - 1);
      setWrong(piece);
      setStatus({ kind: 'bad', text: t.orderWrong });
    }
  }

  function next() {
    if (lastRound) {
      setXpEarned(completeGame(game.lessonSlug, game.xp));
      setWon(true);
    } else {
      startRound(roundIdx + 1, false);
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
        <>
          <p className={styles.prompt}>{L(round.prompt)}</p>
          <div className={styles.board}>
            <section className={`card3d ${g.panel}`} aria-labelledby="co-pieces">
              <h2 className={g.label} id="co-pieces">{t.piecesLabel}</h2>
              <ul className={styles.pieces}>
                {order.map(i => {
                  const done = i < placed;
                  return (
                    <li key={`${roundIdx}-${i}`}>
                      <button type="button"
                        className={`btn ${styles.piece} ${round.code ? styles.code : ''} ${wrong === i ? styles.wrong : ''}`}
                        data-placed={done} aria-disabled={done || roundDone}
                        onClick={() => pick(i)}>
                        <span className={styles.pieceText}>{L(round.pieces[i].text)}</span>
                        {done && <span className={styles.badge} aria-hidden="true">{i + 1}</span>}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className={`card3d ${g.panel}`} aria-labelledby="co-order">
              <h2 className={g.label} id="co-order">{t.orderLabel}</h2>
              <ol className={styles.answer}>
                {round.pieces.map((p, i) => (
                  <li key={`${roundIdx}-${i}`} className={i < placed ? styles.slotFull : styles.slotEmpty}>
                    <span className={styles.slotNum} aria-hidden="true">{i + 1}</span>
                    {i < placed
                      ? <span className={`${styles.slotText} ${round.code ? styles.code : ''}`}>{L(p.text)}</span>
                      : <span className={styles.slotHint}>{i === placed ? t.orderEmpty : ''}</span>}
                  </li>
                ))}
              </ol>
              <StatusLine status={status} fallback={t.orderStart} />
              {roundDone && (
                <div className={g.roundFoot}>
                  <button type="button" className="btn btn-primary btn-lg" onClick={next} autoFocus>
                    {lastRound ? t.continue : t.nextRound} →
                  </button>
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </GameFrame>
  );
}
