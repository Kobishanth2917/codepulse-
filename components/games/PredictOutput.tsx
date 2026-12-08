'use client';

import { useState } from 'react';
import { useApp, useT } from '@/components/Providers';
import {
  completeGame, GameFrame, gameStyles as g, Hearts, LoseScreen, RoundPill, StatusLine, useLocalized, WinScreen,
  type GameBase, type MaybeLocalized, type Status,
} from './GameParts';
import styles from './PredictOutput.module.css';

// ---- Puzzle file shape (content/cpp/<lesson>/game.json, type "predict-output") ----
export type PredictOutputGame = GameBase & {
  type: 'predict-output';
  rounds: {
    /** The C++ code to read. */
    code: string;
    /** Possible screen outputs. "\n" in a string is a real new line. */
    options: string[];
    /** Index of the correct output. */
    answer: number;
    /** Why, shown after the right answer. */
    explain: MaybeLocalized;
  }[];
};

export default function PredictOutput({ game }: { game: PredictOutputGame }) {
  const t = useT().game;
  const { lang } = useApp();
  const text = game.text[lang];
  const L = useLocalized();

  const [roundIdx, setRoundIdx] = useState(0);
  const [wrongPicks, setWrongPicks] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);
  const [lives, setLives] = useState(game.lives);
  const [status, setStatus] = useState<Status>({ kind: 'info', text: '' });
  const [won, setWon] = useState(false);
  const [xpEarned, setXpEarned] = useState<boolean | null>(null);

  const round = game.rounds[roundIdx];
  const lastRound = roundIdx === game.rounds.length - 1;
  const lost = lives === 0;

  function startRound(i: number) {
    setRoundIdx(i);
    setWrongPicks([]);
    setSolved(false);
    setStatus({ kind: 'info', text: '' });
  }

  function reset() {
    setLives(game.lives);
    setWon(false);
    setXpEarned(null);
    startRound(0);
  }

  function pick(i: number) {
    if (solved || wrongPicks.includes(i)) return;
    if (i === round.answer) {
      setSolved(true);
      setStatus({ kind: 'ok', text: `${t.right} ${L(round.explain)}` });
    } else {
      setLives(l => l - 1);
      setWrongPicks(w => [...w, i]);
      setStatus({ kind: 'bad', text: t.predictWrong });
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
        <div className={styles.board}>
          <section className={`card3d ${g.panel}`} aria-labelledby="po-code">
            <h2 className={g.label} id="po-code">{t.codeLabel}</h2>
            <pre key={roundIdx} className={styles.code}><code>{round.code}</code></pre>
          </section>

          <section className={`card3d ${g.panel}`} aria-labelledby="po-screen">
            <h2 className={g.label} id="po-screen">{t.predictPrompt}</h2>
            <ul className={styles.options}>
              {round.options.map((o, i) => {
                const state = wrongPicks.includes(i) ? 'wrong' : solved && i === round.answer ? 'right' : undefined;
                return (
                  <li key={`${roundIdx}-${i}`}>
                    <button type="button" className={styles.screen} data-state={state}
                      aria-disabled={solved || state === 'wrong'}
                      aria-label={t.screenOption(i + 1, o.replace(/\n/g, ' ⏎ '))}
                      onClick={() => pick(i)}>
                      <span className={styles.screenBar} aria-hidden="true"><i /><i /><i /></span>
                      <span className={styles.screenText} aria-hidden="true">{o}<span className={styles.cursor}>▌</span></span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <StatusLine status={status} fallback={t.predictStart} />
            {solved && (
              <div className={g.roundFoot}>
                <button type="button" className="btn btn-primary btn-lg" onClick={next} autoFocus>
                  {lastRound ? t.continue : t.nextRound} →
                </button>
              </div>
            )}
          </section>
        </div>
      )}
    </GameFrame>
  );
}
