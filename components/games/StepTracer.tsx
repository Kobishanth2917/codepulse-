'use client';

import { useState } from 'react';
import { useApp, useT } from '@/components/Providers';
import {
  completeGame, GameFrame, gameStyles as g, Hearts, LoseScreen, RoundPill, StatusLine, useLocalized, WinScreen,
  type GameBase, type MaybeLocalized, type Status,
} from './GameParts';
import styles from './StepTracer.module.css';

type State = { vars: Record<string, string>; buffer: string; output: string };

// ---- Puzzle file shape (content/cpp/<lesson>/game.json, type "step-tracer") ----
export type StepTracerGame = GameBase & {
  type: 'step-tracer';
  rounds: {
    prompt: MaybeLocalized;
    /** The program, one string per line. */
    code: string[];
    /** State before the first step: variable values ("?" = not set yet), keyboard buffer, screen. */
    start: State;
    steps: {
      /** Index (from 0) of the line that runs in this step. */
      line: number;
      question: MaybeLocalized;
      options: MaybeLocalized[];
      answer: number;
      explain: MaybeLocalized;
      /** What changes after this line runs. Missing parts stay the same. */
      after: { vars?: Record<string, string>; buffer?: string; output?: string };
    }[];
  }[];
};

/** Show spaces and Enter so the learner can see them in the buffer. */
function bufferChars(s: string) {
  return [...s].map(c => (c === ' ' ? '␣' : c === '\n' ? '⏎' : c));
}

export default function StepTracer({ game }: { game: StepTracerGame }) {
  const t = useT().game;
  const { lang } = useApp();
  const text = game.text[lang];
  const L = useLocalized();

  const [roundIdx, setRoundIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [state, setState] = useState<State>(game.rounds[0].start);
  const [solved, setSolved] = useState(false);
  const [wrongPicks, setWrongPicks] = useState<number[]>([]);
  const [lives, setLives] = useState(game.lives);
  const [status, setStatus] = useState<Status>({ kind: 'info', text: '' });
  const [won, setWon] = useState(false);
  const [xpEarned, setXpEarned] = useState<boolean | null>(null);

  const round = game.rounds[roundIdx];
  const step = round.steps[stepIdx];
  const lastStep = stepIdx === round.steps.length - 1;
  const lastRound = roundIdx === game.rounds.length - 1;
  const lost = lives === 0;

  function startRound(i: number) {
    setRoundIdx(i);
    setStepIdx(0);
    setState(game.rounds[i].start);
    setSolved(false);
    setWrongPicks([]);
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
    if (i === step.answer) {
      setSolved(true);
      setState(s => ({
        vars: { ...s.vars, ...step.after.vars },
        buffer: step.after.buffer ?? s.buffer,
        output: step.after.output ?? s.output,
      }));
      setStatus({ kind: 'ok', text: `${t.right} ${L(step.explain)}` });
    } else {
      setLives(l => l - 1);
      setWrongPicks(w => [...w, i]);
      setStatus({ kind: 'bad', text: t.traceWrong });
    }
  }

  function next() {
    if (!lastStep) {
      setStepIdx(s => s + 1);
      setSolved(false);
      setWrongPicks([]);
      setStatus({ kind: 'info', text: '' });
    } else if (!lastRound) {
      startRound(roundIdx + 1);
    } else {
      setXpEarned(completeGame(game.lessonSlug, game.xp));
      setWon(true);
    }
  }

  const side = !won && (
    <>
      <RoundPill n={roundIdx + 1} total={game.rounds.length} />
      <Hearts lives={lives} total={game.lives} />
    </>
  );
  const chars = bufferChars(state.buffer);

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
            <section className={`card3d ${g.panel}`} aria-labelledby="st-code">
              <h2 className={g.label} id="st-code">{t.codeLabel}</h2>
              <ol className={styles.code}>
                {round.code.map((line, i) => {
                  const current = i === step.line;
                  const done = i < step.line || (current && solved);
                  return (
                    <li key={`${roundIdx}-${i}`} className={`${styles.line} ${current ? styles.lineNow : done ? styles.lineDone : ''}`}
                      aria-current={current ? 'step' : undefined}>
                      <span className={styles.arrow} aria-hidden="true">{current ? '▶' : ''}</span>
                      <span className={styles.num} aria-hidden="true">{i + 1}</span>
                      <span className={styles.src}>{line || ' '}</span>
                    </li>
                  );
                })}
              </ol>
            </section>

            <section className={`card3d ${g.panel}`} aria-labelledby="st-state">
              <h2 className={g.label} id="st-state">{t.traceState}</h2>

              <p className={styles.subLabel}>{t.bufferLabel}</p>
              <div className={styles.buffer} role="img"
                aria-label={chars.length ? `${t.bufferLabel}: ${chars.join(' ')}` : `${t.bufferLabel}: ${t.bufferEmpty}`}>
                {chars.length === 0 && <span className={styles.bufferEmpty}>{t.bufferEmpty}</span>}
                {chars.map((c, i) => (
                  <span key={`${state.buffer.length}-${i}`} className={`${styles.char} ${c === '␣' || c === '⏎' ? styles.charSpecial : ''}`}>{c}</span>
                ))}
              </div>

              <p className={styles.subLabel}>{t.variablesLabel}</p>
              <ul className={styles.vars}>
                {Object.entries(state.vars).map(([name, value]) => (
                  <li key={name}>
                    <code className={styles.varName}>{name}</code>
                    <span key={value} className={`${styles.varValue} ${value === '?' ? styles.varUnset : ''}`}>{value === '' ? '""' : value}</span>
                  </li>
                ))}
              </ul>

              <p className={styles.subLabel}>{t.screenLabel}</p>
              <pre className={styles.screen}>{state.output}<span className={styles.cursor} aria-hidden="true">▌</span></pre>
            </section>
          </div>

          <section className={`card3d ${g.panel} ${styles.question}`} aria-labelledby="st-q">
            <h2 className={styles.qText} id="st-q">
              <span className={styles.qLine}>{t.traceLine(step.line + 1)}</span> {L(step.question)}
            </h2>
            <ul className={styles.options}>
              {step.options.map((o, i) => {
                const st = wrongPicks.includes(i) ? 'wrong' : solved && i === step.answer ? 'right' : undefined;
                return (
                  <li key={`${roundIdx}-${stepIdx}-${i}`}>
                    <button type="button" className={`btn ${styles.option}`} data-state={st}
                      aria-disabled={solved || st === 'wrong'} onClick={() => pick(i)}>
                      {L(o)}
                    </button>
                  </li>
                );
              })}
            </ul>
            <StatusLine status={status} fallback={t.traceStart} />
            {solved && (
              <div className={g.roundFoot}>
                <button type="button" className="btn btn-primary btn-lg" onClick={next} autoFocus>
                  {!lastStep ? t.nextLine : lastRound ? t.continue : t.nextRound} →
                </button>
              </div>
            )}
          </section>
        </>
      )}
    </GameFrame>
  );
}
