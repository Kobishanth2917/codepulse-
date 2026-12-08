'use client';

import { useState } from 'react';
import { useApp, useT } from '@/components/Providers';
import {
  completeGame, GameFrame, gameStyles as g, Hearts, LoseScreen, RoundPill, StatusLine, useLocalized, WinScreen,
  type GameBase, type MaybeLocalized, type Status,
} from './GameParts';
import styles from './BugHunt.module.css';

// ---- Puzzle file shape (content/cpp/<lesson>/game.json, type "bug-hunt") ----
export type BugHuntGame = GameBase & {
  type: 'bug-hunt';
  rounds: {
    /** File name shown above the code, like "hello.cpp". */
    file: string;
    /** The program, one string per line. */
    code: string[];
    /** Index (from 0) of the line with the bug. */
    bug: number;
    /** What the compiler or linker prints. Compiler output is always English. */
    error: string;
    /** Possible replacements for the bug line. */
    fixes: string[];
    /** Index of the correct fix. */
    fix: number;
    /** Why it was a bug, shown after the fix. */
    explain: MaybeLocalized;
  }[];
};

type Phase = 'find' | 'fix' | 'done';

export default function BugHunt({ game }: { game: BugHuntGame }) {
  const t = useT().game;
  const { lang } = useApp();
  const text = game.text[lang];
  const L = useLocalized();

  const [roundIdx, setRoundIdx] = useState(0);
  const [phase, setPhase] = useState<Phase>('find');
  const [lives, setLives] = useState(game.lives);
  const [wrongLine, setWrongLine] = useState<number | null>(null);
  const [wrongFixes, setWrongFixes] = useState<number[]>([]);
  const [status, setStatus] = useState<Status>({ kind: 'info', text: '' });
  const [won, setWon] = useState(false);
  const [xpEarned, setXpEarned] = useState<boolean | null>(null);

  const round = game.rounds[roundIdx];
  const lastRound = roundIdx === game.rounds.length - 1;
  const lost = lives === 0;

  function startRound(i: number) {
    setRoundIdx(i);
    setPhase('find');
    setWrongLine(null);
    setWrongFixes([]);
    setStatus({ kind: 'info', text: '' });
  }

  function reset() {
    setLives(game.lives);
    setWon(false);
    setXpEarned(null);
    startRound(0);
  }

  function pickLine(i: number) {
    if (phase !== 'find') return;
    if (i === round.bug) {
      setPhase('fix');
      setWrongLine(null);
      setStatus({ kind: 'ok', text: t.bugFound });
    } else {
      setLives(l => l - 1);
      setWrongLine(i);
      setStatus({ kind: 'bad', text: t.bugWrongLine });
    }
  }

  function pickFix(i: number) {
    if (phase !== 'fix' || wrongFixes.includes(i)) return;
    if (i === round.fix) {
      setPhase('done');
      setStatus({ kind: 'ok', text: `${t.fixed} ${L(round.explain)}` });
    } else {
      setLives(l => l - 1);
      setWrongFixes(w => [...w, i]);
      setStatus({ kind: 'bad', text: t.fixWrong });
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
          <section className={`card3d ${g.panel}`} aria-labelledby="bh-code">
            <h2 className={g.label} id="bh-code">{t.codeLabel} · <span className={styles.file}>{round.file}</span></h2>

            <div className={styles.error} role="note" aria-label={t.compilerSays}>
              <span className={styles.errorLabel}>{t.compilerSays}:</span>
              <code className={styles.errorText}>{round.error}</code>
            </div>

            <ol className={styles.code}>
              {round.code.map((line, i) => {
                const isBug = i === round.bug && phase !== 'find';
                const shown = isBug && phase === 'done' ? round.fixes[round.fix] : line;
                const cls = [
                  styles.line,
                  isBug ? (phase === 'done' ? styles.lineFixed : styles.lineBug) : '',
                  wrongLine === i ? styles.lineWrong : '',
                ].join(' ');
                return (
                  <li key={`${roundIdx}-${i}`}>
                    <button type="button" className={cls} aria-disabled={phase !== 'find'}
                      aria-label={t.lineLabel(i + 1, shown.trim() || ' ')} onClick={() => pickLine(i)}>
                      <span className={styles.num} aria-hidden="true">{i + 1}</span>
                      <span className={styles.src} aria-hidden="true">{shown || ' '}</span>
                    </button>
                  </li>
                );
              })}
            </ol>

            {phase !== 'find' && (
              <div className={styles.fixes}>
                <h3 className={g.label}>{t.fixLabel}</h3>
                <ul>
                  {round.fixes.map((f, i) => {
                    const state = wrongFixes.includes(i) ? 'wrong' : phase === 'done' && i === round.fix ? 'right' : undefined;
                    return (
                      <li key={`${roundIdx}-${i}`}>
                        <button type="button" className={`btn ${styles.fix}`} data-state={state}
                          aria-disabled={phase === 'done' || state === 'wrong'} onClick={() => pickFix(i)}>
                          {f.trim()}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            <StatusLine status={status} fallback={t.bugStart} />
            {phase === 'done' && (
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
