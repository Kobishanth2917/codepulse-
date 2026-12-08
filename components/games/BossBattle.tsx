'use client';

import { useEffect, useState } from 'react';
import { useT } from '@/components/Providers';
import { BOSS_BADGE_ID, BOSS_DONE_ID, bossStatus, COURSE_HREF, lessonHref, lessonStatuses, nextUnfinished } from '@/lib/course';
import { rewardOnce, useProgress } from '@/lib/progress';
import { gameStyles as g, Hearts, StatusLine, useLocalized, type MaybeLocalized, type Status } from './GameParts';
import styles from './BossBattle.module.css';

// ---- Boss file shape (content/cpp/boss-level-1/boss.json) ----
type RoundBase = { lesson: number; explain: MaybeLocalized };
export type BossRound = RoundBase & (
  | { kind: 'choice'; question: MaybeLocalized; code?: string; options: MaybeLocalized[]; codeOptions?: boolean; answer: number }
  | { kind: 'predict'; code: string; options: string[]; answer: number }
  | { kind: 'bug'; file: string; code: string[]; error: string; bug: number }
  | { kind: 'order'; pieces: string[]; shuffle: number[] }
);
export type BossData = {
  level: number;
  xp: number;
  lives: number;
  seconds: number;
  pointsPerRound: number;
  rounds: BossRound[];
};

type Phase = 'intro' | 'play' | 'won' | 'lost';
const BEST_KEY = 'cp-boss-best:level-1';

function readBest() {
  try { return Number(localStorage.getItem(BEST_KEY)) || 0; } catch { return 0; }
}
function saveBest(n: number) {
  try { localStorage.setItem(BEST_KEY, String(n)); } catch {}
}
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export default function BossBattle({ boss }: { boss: BossData }) {
  const t = useT().boss;
  const tg = useT().game;
  const L = useLocalized();
  const { done } = useProgress();

  // Progress lives in localStorage, so wait for the browser before deciding "locked".
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const [phase, setPhase] = useState<Phase>('intro');
  const [roundIdx, setRoundIdx] = useState(0);
  const [lives, setLives] = useState(boss.lives);
  const [score, setScore] = useState(0);
  const [right, setRight] = useState(0);
  const [left, setLeft] = useState(boss.seconds);
  const [endAt, setEndAt] = useState(0);
  const [lostBy, setLostBy] = useState<'time' | 'lives'>('lives');
  // Answer state for the current round
  const [picked, setPicked] = useState<number | null>(null); // option or line index
  const [placed, setPlaced] = useState(0); // order rounds: pieces placed
  const [answered, setAnswered] = useState<'right' | 'missed' | null>(null);
  const [status, setStatus] = useState<Status>({ kind: 'info', text: '' });
  const [result, setResult] = useState<{ bonus: number; total: number; best: number; newBest: boolean; xp: boolean; badge: boolean } | null>(null);
  const [best, setBest] = useState(0);
  useEffect(() => setBest(readBest()), []);

  // The countdown. Uses the end time, so it stays right even if the tab sleeps.
  useEffect(() => {
    if (phase !== 'play') return;
    const tick = () => {
      const s = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) { setLostBy('time'); setPhase('lost'); }
    };
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [phase, endAt]);

  if (!mounted) return <div className={`container ${g.wrap}`} style={{ minHeight: 400 }} />;

  const statusNow = bossStatus(done);
  const round = boss.rounds[roundIdx];
  const lastRound = roundIdx === boss.rounds.length - 1;

  function start() {
    setRoundIdx(0);
    setLives(boss.lives);
    setScore(0);
    setRight(0);
    setLeft(boss.seconds);
    setEndAt(Date.now() + boss.seconds * 1000);
    setResult(null);
    resetRound();
    setPhase('play');
  }

  function resetRound() {
    setPicked(null);
    setPlaced(0);
    setAnswered(null);
    setStatus({ kind: 'info', text: '' });
  }

  function win() {
    setScore(s => s + boss.pointsPerRound);
    setRight(r => r + 1);
    setAnswered('right');
    setStatus({ kind: 'ok', text: `${t.right(boss.pointsPerRound)} ${L(round.explain)}` });
  }

  function miss() {
    setLives(l => l - 1);
    setAnswered('missed');
    setStatus({ kind: 'bad', text: `${t.missed} ${L(round.explain)}` });
  }

  function pick(i: number) {
    if (answered) return;
    setPicked(i);
    const correct = round.kind === 'bug' ? round.bug : round.kind === 'order' ? -1 : round.answer;
    if (i === correct) win(); else miss();
  }

  function placePiece(i: number) {
    if (answered || round.kind !== 'order' || i < placed) return;
    if (i === placed) {
      setPlaced(placed + 1);
      if (placed + 1 === round.pieces.length) win();
    } else {
      setPicked(i);
      setPlaced(round.pieces.length); // show the right order
      miss();
    }
  }

  function next() {
    if (lives === 0) { setLostBy('lives'); setPhase('lost'); return; }
    if (!lastRound) { setRoundIdx(roundIdx + 1); resetRound(); return; }
    // Beat the boss
    const bonus = left;
    const total = score + bonus;
    const oldBest = readBest();
    if (total > oldBest) saveBest(total);
    const xp = rewardOnce(BOSS_DONE_ID, boss.xp);
    const badge = rewardOnce(BOSS_BADGE_ID, 0);
    setResult({ bonus, total, best: Math.max(total, oldBest), newBest: total > oldBest, xp, badge });
    setBest(Math.max(total, oldBest));
    setPhase('won');
  }

  // ---------- Locked ----------
  if (statusNow === 'locked' && phase === 'intro') {
    const doneCount = lessonStatuses(done).filter(s => s === 'done').length;
    const nextLesson = nextUnfinished(done);
    return (
      <div className={`container ${g.wrap}`}>
        <section className={`card3d ${g.end}`}>
          <div className={`${g.endIcon} ${styles.lockIcon}`} aria-hidden="true">🔒</div>
          <p className={styles.kicker}>{t.kicker}</p>
          <h1 className={g.endTitle}>{t.lockedTitle}</h1>
          <p className={g.endText}>{t.lockedBody(doneCount, lessonStatuses(done).length)}</p>
          <div className={g.endButtons}>
            {nextLesson && <a href={lessonHref(nextLesson.slug)} className="btn btn-primary btn-lg">{t.lockedCta(nextLesson.number)} →</a>}
            <a href={COURSE_HREF} className="btn btn-lg">{t.toCourse}</a>
          </div>
        </section>
      </div>
    );
  }

  // ---------- Intro ----------
  if (phase === 'intro') {
    return (
      <div className={`container ${g.wrap}`}>
        <section className={`card3d ${g.end} ${styles.intro}`}>
          <div className={`${g.endIcon} ${styles.bossIcon}`} aria-hidden="true">⚔️</div>
          <p className={styles.kicker}>{t.kicker}</p>
          <h1 className={g.endTitle}>{t.title}</h1>
          <p className={g.endText} style={{ marginBottom: 16 }}>{t.intro}</p>
          <ul className={styles.rules}>
            {t.rules.map(r => <li key={r}>{r}</li>)}
          </ul>
          <p className={styles.reward}><span className="pill pill-yellow">{t.rewardLine(boss.xp)}</span></p>
          {best > 0 && <p className={styles.best}>{t.best(best)}</p>}
          <div className={g.endButtons}>
            <button type="button" className="btn btn-primary btn-lg" onClick={start}>{t.start} →</button>
          </div>
        </section>
      </div>
    );
  }

  // ---------- Won ----------
  if (phase === 'won' && result) {
    return (
      <div className={`container ${g.wrap}`}>
        <section className={`card3d ${g.end} ${styles.winCard}`} aria-live="polite">
          <div className={g.endIcon} aria-hidden="true">🏆</div>
          <h1 className={g.endTitle}>{t.winTitle}</h1>
          <p className={g.endLine}>
            <span>{t.winScore(result.total, result.bonus)}</span>
            {result.newBest && <span className="pill pill-lav">{t.newBest}</span>}
          </p>
          <div className={styles.badge}>
            <span className={styles.badgeIcon} aria-hidden="true">🏆</span>
            <span>
              <strong>{t.badge}</strong>
              <span className={styles.badgeSub}>{result.badge ? t.badgeLine : t.badgeAgain}</span>
            </span>
            <span className="pill pill-yellow">{result.xp ? tg.xpEarned(boss.xp) : tg.xpAlready}</span>
          </div>
          <div className={styles.level2}>
            <p className={styles.level2Name}>{t.level2}</p>
            <p className={styles.level2Soon}>{t.level2Soon}</p>
          </div>
          <div className={g.endButtons}>
            <button type="button" className="btn btn-lg" onClick={start}>↺ {t.playAgain}</button>
            <a href="/dashboard/" className="btn btn-primary btn-lg">{t.toDashboard} →</a>
          </div>
        </section>
      </div>
    );
  }

  // ---------- Lost ----------
  if (phase === 'lost') {
    return (
      <div className={`container ${g.wrap}`}>
        <section className={`card3d ${g.end}`} aria-live="polite">
          <div className={`${g.endIcon} ${g.endIconLose}`} aria-hidden="true">{lostBy === 'time' ? '⏰' : '💔'}</div>
          <h1 className={g.endTitle}>{lostBy === 'time' ? t.loseTime : t.loseLives}</h1>
          <p className={g.endText}>{t.loseLine(right, boss.rounds.length)}</p>
          <div className={g.endButtons}>
            <button type="button" className="btn btn-primary btn-lg" onClick={start}>↺ {t.playAgain}</button>
            <a href={COURSE_HREF} className="btn btn-lg">{t.toCourse}</a>
          </div>
        </section>
      </div>
    );
  }

  // ---------- Playing ----------
  const correctIdx = round.kind === 'bug' ? round.bug : round.kind === 'order' ? -1 : round.answer;
  const optionState = (i: number) =>
    answered && i === correctIdx ? 'right' : answered && i === picked ? 'wrong' : undefined;

  return (
    <div className={`container ${g.wrap}`}>
      <div className={styles.hud}>
        <div>
          <p className={styles.kicker}>{t.kicker}</p>
          <h1 className={styles.hudTitle}>{t.title}</h1>
        </div>
        <div className={styles.hudRight}>
          <span className={`${styles.timer} ${left <= 60 ? styles.timerLow : ''}`} role="timer" aria-label={t.timer(clock(left))}>
            ⏱ {clock(left)}
          </span>
          <span className={styles.score} aria-label={`${t.score}: ${score}`}>{t.score} <strong>{score}</strong></span>
          <Hearts lives={lives} total={boss.lives} />
        </div>
      </div>

      <div className={styles.progress} aria-hidden="true">
        {boss.rounds.map((_, i) => <span key={i} className={`${styles.progDot} ${i < roundIdx ? styles.progDone : i === roundIdx ? styles.progNow : ''}`} />)}
      </div>

      <section key={roundIdx} className={`card3d ${g.panel} ${styles.round}`} aria-labelledby="boss-q">
        <div className={styles.roundHead}>
          <span className="pill pill-lav">{tg.roundOf(roundIdx + 1, boss.rounds.length)}</span>
          <span className={styles.from}>{t.from(round.lesson)}</span>
        </div>

        {round.kind === 'choice' && (
          <>
            <h2 className={styles.q} id="boss-q">{L(round.question)}</h2>
            {round.code && <pre className={styles.code}>{round.code}</pre>}
            <ul className={styles.options}>
              {round.options.map((o, i) => (
                <li key={i}>
                  <button type="button" className={`btn ${styles.opt} ${round.codeOptions || !!round.code || typeof o === 'string' ? styles.mono : ''}`}
                    data-state={optionState(i)} aria-disabled={!!answered} onClick={() => pick(i)}>{L(o)}</button>
                </li>
              ))}
            </ul>
          </>
        )}

        {round.kind === 'predict' && (
          <>
            <h2 className={styles.q} id="boss-q">{tg.predictPrompt}</h2>
            <pre className={styles.code}>{round.code}</pre>
            <ul className={styles.options}>
              {round.options.map((o, i) => (
                <li key={i}>
                  <button type="button" className={`btn ${styles.opt} ${styles.screen}`} data-state={optionState(i)}
                    aria-disabled={!!answered} aria-label={tg.screenOption(i + 1, o.replace(/\n/g, ' ⏎ '))} onClick={() => pick(i)}>
                    <span aria-hidden="true">{o}</span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}

        {round.kind === 'bug' && (
          <>
            <h2 className={styles.q} id="boss-q">{t.bugPrompt}</h2>
            <div className={styles.error}><strong>{tg.compilerSays}:</strong> <code>{round.error}</code></div>
            <ol className={styles.lines}>
              {round.code.map((line, i) => (
                <li key={i}>
                  <button type="button" className={styles.line} data-state={optionState(i)} aria-disabled={!!answered}
                    aria-label={tg.lineLabel(i + 1, line.trim() || ' ')} onClick={() => pick(i)}>
                    <span className={styles.num} aria-hidden="true">{i + 1}</span>
                    <span className={styles.src} aria-hidden="true">{line || ' '}</span>
                  </button>
                </li>
              ))}
            </ol>
          </>
        )}

        {round.kind === 'order' && (
          <>
            <h2 className={styles.q} id="boss-q">{t.orderPrompt}</h2>
            <div className={styles.orderBoard}>
              <ul className={styles.options}>
                {round.shuffle.map(i => (
                  <li key={i}>
                    <button type="button" className={`btn ${styles.opt} ${styles.mono}`}
                      data-state={i < placed && answered !== 'missed' ? 'right' : answered === 'missed' && i === picked ? 'wrong' : undefined}
                      aria-disabled={!!answered || i < placed} onClick={() => placePiece(i)}>
                      {round.pieces[i]}
                    </button>
                  </li>
                ))}
              </ul>
              <ol className={styles.orderOut}>
                {round.pieces.map((p, i) => (
                  <li key={i} className={i < placed ? styles.orderFull : ''}>{i < placed ? p : ' '}</li>
                ))}
              </ol>
            </div>
          </>
        )}

        <StatusLine status={status} fallback={round.kind === 'choice' ? t.choicePrompt : round.kind === 'predict' ? tg.predictStart : round.kind === 'bug' ? tg.bugStart : tg.orderStart} />
        {answered && (
          <div className={g.roundFoot}>
            <button type="button" className="btn btn-primary btn-lg" onClick={next} autoFocus>
              {lastRound || lives === 0 ? t.finish : t.next} →
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
