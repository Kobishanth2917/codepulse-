'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useApp, useT } from '@/components/Providers';
import type { Lang } from '@/lib/i18n';
import type { ChipLayout, RamScene, SceneState } from './ramScene';
import styles from './Pointers3D.module.css';

export type PointersContent = {
  title: string;
  intro: string;
  code: string[];
  output: string;
  chips: ChipLayout[];
  steps: string[];
};
type Text = Partial<Pick<PointersContent, 'title' | 'intro' | 'steps'>>;

/**
 * What the RAM looks like after `step` lines have run.
 * step 0 = nothing run yet, step 5 = all 5 lines run.
 * `sparkDone` is false only while the *p = 25 spark is still travelling.
 */
function stateFor(step: number, sparkDone: boolean): SceneState {
  const free = { raised: false, kind: 'free' as const };
  const chips: SceneState['chips'] = [free, free, free, free, free, free];
  if (step >= 1) chips[0] = { raised: true, kind: 'int', name: 'score', value: step >= 4 && sparkDone ? '25' : '10' };
  if (step >= 2) chips[1] = { raised: true, kind: 'int', name: 'bonus', value: '5' };
  if (step >= 3) chips[2] = { raised: true, kind: 'pointer', name: 'p', value: '0x1000' };
  return {
    chips,
    arrow: step >= 3 ? { from: 2, to: 0 } : null,
    focus: step === 5 ? 0 : null,
  };
}

export default function Pointers3D({ content }: { content: { en: PointersContent; ta: Text; si: Text } }) {
  const { lang, theme } = useApp();
  const t = useT();
  const s = t.scene;
  const c = mergeText(content, lang);
  const total = c.code.length;

  const [step, setStep] = useState(0);
  const [sparkDone, setSparkDone] = useState(true);
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  const boxRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<RamScene | null>(null);

  // Create the 3D scene once, in the browser only.
  useEffect(() => {
    let cancelled = false;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // DEV ONLY: open the page with ?no3d=1 to see the "3D can't run" message.
    // In production builds this whole `if` is removed, so the URL does nothing.
    if (process.env.NODE_ENV !== 'production' && new URLSearchParams(window.location.search).get('no3d') === '1') {
      setStatus('failed');
      return;
    }
    import('./ramScene')
      .then(m => {
        if (cancelled || !boxRef.current) return;
        if (!m.hasWebGL()) return setStatus('failed');
        try {
          sceneRef.current = m.createRamScene(boxRef.current, {
            chips: content.en.chips,
            dark: document.documentElement.dataset.theme === 'dark',
            reducedMotion,
            onContextLost: () => setStatus('failed'),
          });
          setStatus('ready');
        } catch {
          setStatus('failed');
        }
      })
      .catch(() => !cancelled && setStatus('failed'));
    return () => {
      cancelled = true;
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, [content.en.chips]);

  // Keep the scene in sync with the step and the theme.
  useEffect(() => {
    sceneRef.current?.setState(stateFor(step, sparkDone));
  }, [step, sparkDone, status]);
  useEffect(() => {
    sceneRef.current?.setTheme(theme === 'dark');
  }, [theme, status]);

  const go = useCallback(
    (next: number) => {
      const scene = sceneRef.current;
      scene?.cancelSpark();
      // Moving forward onto *p = 25: send a spark along the arrow first.
      if (next === 4 && step === 3 && scene) {
        setSparkDone(false);
        setStep(next);
        scene.playSpark(() => setSparkDone(true));
      } else {
        setSparkDone(true);
        setStep(next);
      }
    },
    [step],
  );

  const printed = step >= 5;

  return (
    <div className={`container ${styles.wrap}`}>
      <p className={styles.kicker}>{s.kicker}</p>
      <h1 className={styles.h1}>{c.title}</h1>
      <p className={styles.intro}>{c.intro}</p>

      <div className={styles.grid}>
        {/* 3D scene */}
        <section className={`card3d ${styles.sceneCard}`} aria-label={s.sceneLabel}>
          {status === 'failed' ? (
            <div className={styles.fallback} role="status">
              <div className={styles.fallbackIcon} aria-hidden="true">
                <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2 3 7v10l9 5 9-5V7z" /><path d="m3 7 9 5 9-5M12 12v10" /></svg>
              </div>
              <h2>{s.webglTitle}</h2>
              <p>{s.webglBody}</p>
            </div>
          ) : (
            <>
              <div ref={boxRef} className={styles.canvasBox} role="img" aria-label={`${s.sceneLabel}. ${c.steps[step]}`}>
                {status === 'loading' && <div className={styles.loading}>{s.loading}</div>}
              </div>
              <div className={styles.sceneBar}>
                <div className={styles.legend}>
                  <span className="pill pill-teal">● {s.legendValue}</span>
                  <span className="pill pill-pink">● {s.legendPointer}</span>
                </div>
                <p className={styles.hint}>{s.dragHint}</p>
                <button type="button" className="btn" onClick={() => sceneRef.current?.resetView()} disabled={status !== 'ready'}>
                  {s.resetView}
                </button>
              </div>
            </>
          )}
        </section>

        {/* Code stepper */}
        <section className={`card3d ${styles.panel}`} aria-labelledby="ptr-code">
          <h2 className={styles.label} id="ptr-code">{s.codeLabel}</h2>
          <ol className={styles.code}>
            {c.code.map((line, i) => {
              const n = i + 1;
              const state = n < step ? 'run' : n === step ? 'current' : 'todo';
              return (
                <li key={line} className={styles.codeLine} data-state={state} aria-current={state === 'current' ? 'step' : undefined}>
                  <span className={styles.lineNum} aria-hidden="true">{n}</span>
                  <span className={styles.marker} aria-hidden="true">{state === 'current' ? '▶' : ''}</span>
                  <code className={styles.lineCode}>{line}</code>
                </li>
              );
            })}
          </ol>

          <p className={styles.explain} aria-live="polite">
            <span className={styles.stepCount}>
              {step === 0 ? t.lesson.stepOf(1, total + 1) : `${s.line(step)} · ${t.lesson.stepOf(step + 1, total + 1)}`}
            </span>
            {c.steps[step]}
          </p>
          <div className={styles.dots} aria-hidden="true">
            {Array.from({ length: total + 1 }, (_, i) => <span key={i} className={`${styles.dot} ${i <= step ? styles.dotOn : ''}`} />)}
          </div>

          <div className={styles.buttons}>
            <button type="button" className="btn" onClick={() => go(step - 1)} disabled={step === 0}>
              ← {t.lesson.back}
            </button>
            {step < total ? (
              <button type="button" className="btn btn-primary" onClick={() => go(step + 1)}>
                {t.lesson.next} →
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={() => go(0)}>
                ↺ {t.lesson.restart}
              </button>
            )}
          </div>

          <h2 className={styles.label} id="ptr-output">{t.lesson.output}</h2>
          <pre className={styles.output} aria-labelledby="ptr-output" aria-live="polite">
            {printed ? <span className={styles.outputNew}>{c.output}</span> : <span className={styles.outputEmpty}>{s.outputEmpty}</span>}
          </pre>
        </section>
      </div>
    </div>
  );
}

function mergeText(content: { en: PointersContent; ta: Text; si: Text }, lang: Lang): PointersContent {
  return lang === 'en' ? content.en : { ...content.en, ...content[lang] };
}
