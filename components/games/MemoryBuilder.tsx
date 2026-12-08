'use client';

import { useState, type CSSProperties } from 'react';
import { useApp, useT } from '@/components/Providers';
import type { Lang } from '@/lib/i18n';
import { lessonDoneId, nextHref } from '@/lib/course';
import { rewardOnce } from '@/lib/progress';
import styles from './MemoryBuilder.module.css';

// ---- Puzzle file shape (content/cpp/<lesson>/game.json, type "memory-builder") ----
export type MemoryBuilderGame = {
  type: 'memory-builder';
  lessonSlug: string;
  lessonNumber: number;
  lessonHref: string;
  xp: number;
  lives: number;
  /** Address of byte 0, as a number (4096 = 0x1000). */
  baseAddress: number;
  /** How many 1-byte ticks to draw. Must be a multiple of 8. */
  memoryBytes: number;
  variables: { id: string; code: string; type: string; name: string; value: string; size: number }[];
  /** Boxes never cross an 8-byte line (C++ aligns them), so the phone layout can wrap every 8 bytes. */
  boxes: { offset: number; size: number }[];
  text: Record<Lang, { title: string; intro: string }>;
};

type Status = { kind: 'info' | 'ok' | 'bad'; text: string };

const hex = (n: number) => `0x${n.toString(16)}`;

/** Grid position for something at byte `offset`, in both layouts (see the CSS file). */
function place(offset: number, row: 0 | 1 | 2, span = 1): CSSProperties {
  const line = Math.floor(offset / 8);
  return {
    '--c16': offset + 1,
    '--r16': row + 1,
    '--c8': (offset % 8) + 1,
    '--r8': line * 3 + row + 1,
    '--span': span,
  } as CSSProperties;
}

export default function MemoryBuilder({ game }: { game: MemoryBuilderGame }) {
  const t = useT().game;
  const { lang } = useApp();
  const text = game.text[lang];

  const [selected, setSelected] = useState<string | null>(null);
  // box offset → variable id
  const [filled, setFilled] = useState<Record<number, string>>({});
  const [lives, setLives] = useState(game.lives);
  const [wrongBox, setWrongBox] = useState<number | null>(null);
  const [status, setStatus] = useState<Status>({ kind: 'info', text: '' });
  const [xpEarned, setXpEarned] = useState<boolean | null>(null);

  const placedIds = Object.values(filled);
  const won = placedIds.length === game.variables.length;
  const lost = lives === 0;
  const selectedVar = game.variables.find(v => v.id === selected);

  function reset() {
    setSelected(null);
    setFilled({});
    setLives(game.lives);
    setWrongBox(null);
    setStatus({ kind: 'info', text: '' });
    setXpEarned(null);
  }

  function pickVariable(id: string) {
    if (placedIds.includes(id)) return;
    setSelected(id);
    setWrongBox(null);
    const v = game.variables.find(x => x.id === id)!;
    setStatus({ kind: 'info', text: t.pickBox(v.code) });
  }

  function pickBox(offset: number, size: number) {
    if (filled[offset]) return setStatus({ kind: 'info', text: t.taken });
    if (!selectedVar) return setStatus({ kind: 'info', text: t.pickFirst });

    if (selectedVar.size === size) {
      const next = { ...filled, [offset]: selectedVar.id };
      setFilled(next);
      setSelected(null);
      setWrongBox(null);
      setStatus({ kind: 'ok', text: t.placed(selectedVar.name, size, hex(game.baseAddress + offset)) });
      if (Object.keys(next).length === game.variables.length) {
        // Give the lesson's XP only the first time the game is won.
        rewardOnce(lessonDoneId(game.lessonSlug), 0);
        setXpEarned(rewardOnce(`game:cpp:${game.lessonSlug}`, game.xp));
      }
    } else {
      setLives(l => l - 1);
      setWrongBox(offset);
      setStatus({ kind: 'bad', text: t.wrong(selectedVar.type, selectedVar.size, size) });
    }
  }

  const hearts = (
    <div className={styles.hearts} role="img" aria-label={t.lives(lives, game.lives)}>
      {Array.from({ length: game.lives }, (_, i) => (
        <svg key={`${i}-${i < lives}`} width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"
          className={i < lives ? styles.heart : `${styles.heartLost} ${styles.heartPop}`}>
          <path fill="currentColor" d="M12 21s-7.5-4.7-9.6-9.5C.9 7.9 3.3 4 7 4c2.1 0 3.6 1.1 5 3 1.4-1.9 2.9-3 5-3 3.7 0 6.1 3.9 4.6 7.5C19.5 16.3 12 21 12 21z" />
        </svg>
      ))}
    </div>
  );

  return (
    <div className={`container ${styles.wrap}`}>
      <div className={styles.head}>
        <div>
          <h1 className={styles.title}>{text.title}</h1>
          <p className={styles.intro}>{text.intro}</p>
        </div>
        {!won && hearts}
      </div>

      {won ? (
        <WinScreen game={game} xpEarned={xpEarned} onReplay={reset} />
      ) : lost ? (
        <LoseScreen game={game} onReplay={reset} />
      ) : (
        <div className={styles.board}>
          {/* Left: variables */}
          <section className={`card3d ${styles.panel}`} aria-labelledby="mb-vars">
            <h2 className={styles.label} id="mb-vars">{t.variablesLabel}</h2>
            <ul className={styles.vars}>
              {game.variables.map(v => {
                const placed = placedIds.includes(v.id);
                return (
                  <li key={v.id}>
                    <button type="button" className={`btn ${styles.varBtn}`}
                      aria-pressed={selected === v.id} aria-disabled={placed} data-placed={placed}
                      onClick={() => pickVariable(v.id)}>
                      <span>{v.code}</span>
                      {placed && <span aria-hidden="true">✓</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
            <p className={styles.count}>{t.placedCount(placedIds.length, game.variables.length)}</p>
          </section>

          {/* Right: memory */}
          <section className={`card3d ${styles.panel}`} aria-labelledby="mb-mem">
            <h2 className={styles.label} id="mb-mem">{t.memoryLabel}</h2>
            <div className={styles.memory}>
              {game.boxes.map(b => {
                const v = game.variables.find(x => x.id === filled[b.offset]);
                const address = hex(game.baseAddress + b.offset);
                const cls = [styles.box, v ? styles.boxFilled : selectedVar ? styles.boxReady : '', wrongBox === b.offset ? styles.boxWrong : ''].join(' ');
                return (
                  <button key={b.offset} type="button" className={cls} style={place(b.offset, 0, b.size)}
                    aria-label={t.boxLabel(address, b.size, v ? `${v.name} = ${v.value}` : null)}
                    aria-disabled={!!v}
                    onClick={() => pickBox(b.offset, b.size)}>
                    {v ? (
                      <>
                        <span className={styles.boxValue}>{v.value}</span>
                        <span className={styles.boxName}>{v.name}</span>
                      </>
                    ) : (
                      <span className={styles.boxSize}>{t.bytesWord(b.size)}</span>
                    )}
                  </button>
                );
              })}
              {game.boxes.map(b => (
                <span key={`a${b.offset}`} className={styles.address} style={place(b.offset, 1)}>
                  {hex(game.baseAddress + b.offset)}
                </span>
              ))}
              {Array.from({ length: game.memoryBytes }, (_, i) => {
                const owner = game.boxes.find(b => i >= b.offset && i < b.offset + b.size);
                const used = owner && filled[owner.offset];
                return <span key={`t${i}`} aria-hidden="true" className={`${styles.tick} ${used ? styles.tickUsed : ''}`} style={place(i, 2)} />;
              })}
            </div>
            <p className={styles.tickNote}>{t.tickLabel}</p>

            <p className={`${styles.status} ${status.kind === 'ok' ? styles.statusOk : status.kind === 'bad' ? styles.statusBad : ''}`} aria-live="polite">
              {status.text || t.start}
            </p>
          </section>
        </div>
      )}
    </div>
  );
}

function WinScreen({ game, xpEarned, onReplay }: { game: MemoryBuilderGame; xpEarned: boolean | null; onReplay: () => void }) {
  const t = useT().game;
  // "char 1, short 2, int 4, double 8": types sorted by size.
  const sizes = [...game.variables].sort((a, b) => a.size - b.size);
  return (
    <section className={`card3d ${styles.end}`} aria-live="polite">
      <div className={styles.endIcon}>
        <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3" />
        </svg>
      </div>
      <h2 className={styles.endTitle}>{t.winTitle}</h2>
      <p className={styles.endLine}>
        <span>{t.winLine(game.lessonNumber)}</span>
        <span aria-hidden="true">·</span>
        <span className="pill pill-yellow">{xpEarned ? t.xpEarned(game.xp) : t.xpAlready}</span>
      </p>
      <p style={{ margin: 0, color: 'var(--muted)', fontWeight: 600 }}>{t.remember}</p>
      <ul className={styles.summary}>
        {sizes.map(v => <li key={v.id}>{v.type} {v.size}</li>)}
      </ul>
      <div className={styles.endButtons}>
        <button type="button" className="btn btn-lg" onClick={onReplay}>↺ {t.playAgain}</button>
        <a href={nextHref(game.lessonSlug)} className="btn btn-primary btn-lg">{t.continue} →</a>
      </div>
    </section>
  );
}

function LoseScreen({ game, onReplay }: { game: MemoryBuilderGame; onReplay: () => void }) {
  const t = useT().game;
  return (
    <section className={`card3d ${styles.end}`} aria-live="polite">
      <div className={`${styles.endIcon} ${styles.endIconLose}`}>
        <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M12 21s-7.5-4.7-9.6-9.5C.9 7.9 3.3 4 7 4c2.1 0 3.6 1.1 5 3 1.4-1.9 2.9-3 5-3 3.7 0 6.1 3.9 4.6 7.5C19.5 16.3 12 21 12 21zM9 9l6 6M15 9l-6 6" />
        </svg>
      </div>
      <h2 className={styles.endTitle}>{t.loseTitle}</h2>
      <p style={{ margin: '0 0 24px', color: 'var(--muted)' }}>{t.loseLine}</p>
      <div className={styles.endButtons}>
        <button type="button" className="btn btn-primary btn-lg" onClick={onReplay}>↺ {t.playAgain}</button>
        <a href={game.lessonHref} className="btn btn-lg">{t.backToLesson}</a>
      </div>
    </section>
  );
}
