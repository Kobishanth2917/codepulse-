'use client';

import { useState, type CSSProperties } from 'react';
import { useApp, useT } from '@/components/Providers';
import { completeGame, GameFrame, gameStyles as g, Hearts, LoseScreen, StatusLine, WinScreen, type GameBase, type Status } from './GameParts';
import styles from './MemoryBuilder.module.css';

// ---- Puzzle file shape (content/cpp/<lesson>/game.json, type "memory-builder") ----
export type MemoryBuilderGame = GameBase & {
  type: 'memory-builder';
  /** Address of byte 0, as a number (4096 = 0x1000). */
  baseAddress: number;
  /** How many 1-byte ticks to draw. Must be a multiple of 8. */
  memoryBytes: number;
  variables: { id: string; code: string; type: string; name: string; value: string; size: number }[];
  /** Boxes never cross an 8-byte line (C++ aligns them), so the phone layout can wrap every 8 bytes. */
  boxes: { offset: number; size: number }[];
};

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
        // Marks the lesson done; XP is given only the first time.
        setXpEarned(completeGame(game.lessonSlug, game.xp));
      }
    } else {
      setLives(l => l - 1);
      setWrongBox(offset);
      setStatus({ kind: 'bad', text: t.wrong(selectedVar.type, selectedVar.size, size) });
    }
  }

  // "char 1, short 2, int 4, double 8": types sorted by size.
  const sizes = [...game.variables].sort((a, b) => a.size - b.size).map(v => `${v.type} ${v.size}`);

  return (
    <GameFrame text={text} side={!won && <Hearts lives={lives} total={game.lives} />}>
      {won ? (
        <WinScreen lessonSlug={game.lessonSlug} xp={game.xp} xpEarned={xpEarned} title={text.win ?? t.winTitle} remember={sizes} onReplay={reset} />
      ) : lost ? (
        <LoseScreen lessonSlug={game.lessonSlug} line={text.lose ?? t.loseLine} onReplay={reset} />
      ) : (
        <div className={styles.board}>
          {/* Left: variables */}
          <section className={`card3d ${g.panel}`} aria-labelledby="mb-vars">
            <h2 className={g.label} id="mb-vars">{t.variablesLabel}</h2>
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
          <section className={`card3d ${g.panel}`} aria-labelledby="mb-mem">
            <h2 className={g.label} id="mb-mem">{t.memoryLabel}</h2>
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

            <StatusLine status={status} fallback={t.start} />
          </section>
        </div>
      )}
    </GameFrame>
  );
}
