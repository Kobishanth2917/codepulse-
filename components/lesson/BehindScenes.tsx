'use client';

import { useState } from 'react';
import { useT } from '@/components/Providers';
import type { Lesson } from '@/lib/content';
import styles from './Lesson.module.css';

type Props = { visual: Lesson['behindVisual']; text: Lesson['behind'] };

// Step-by-step memory animation. Each step reveals a bit more:
// "reserved" → the box lights up, "value" → the value appears, "name" → the name tag appears.
export default function BehindScenes({ visual, text }: Props) {
  const t = useT().lesson;
  const [step, setStep] = useState(0);
  const total = visual.steps.length;
  const current = visual.steps[step];
  // Steps always go reserved → value → name, so "reached" means "at or past".
  const order = ['reserved', 'value', 'name'];
  const reached = (show: string) => order.indexOf(current.show) >= order.indexOf(show);

  return (
    <div className={styles.stage}>
      <p className={styles.muted} style={{ marginBottom: 12 }}>{text.intro}</p>

      <pre className={styles.stageLine}>
        <code>{highlightPart(visual.line, current.highlight, current.show === 'value')}</code>
      </pre>

      <p className={styles.memLabel}>{t.memoryLabel}</p>
      <div className={styles.memRow}>
        {visual.boxes.map((address, i) => {
          const target = i === visual.target;
          return (
            <div key={address} className={styles.slot}>
              {target && reached('name')
                ? <span className={styles.nameTag}>{visual.name}</span>
                : <span className={styles.nameSpace} aria-hidden="true" />}

              <div className={`${styles.box} ${target ? styles.boxActive : ''}`}>
                {target && reached('value') ? (
                  <>
                    <span className={styles.boxValue}>{visual.value}</span>
                    <span className={styles.boxBits}>{visual.binary}</span>
                  </>
                ) : target ? (
                  <span className="pill pill-teal">{text.reserved}</span>
                ) : (
                  <span className={styles.boxFree}>{text.free}</span>
                )}
              </div>

              {target && (
                <>
                  <div className={styles.bytes} aria-hidden="true">
                    {Array.from({ length: visual.bytes }, (_, b) => <span key={b} className={styles.byte} style={{ animationDelay: `${b * 0.08}s` }} />)}
                  </div>
                  <span className={styles.bytesLabel}>{t.bytes(visual.bytes)}</span>
                </>
              )}
              <span className={styles.address}>{address}</span>
            </div>
          );
        })}
      </div>

      <p className={styles.stepText} aria-live="polite">
        <span className={styles.stepCount}>{t.stepOf(step + 1, total)}</span>
        {text.steps[step]}
      </p>

      <div className={styles.stepRow}>
        <div className={styles.dots} aria-hidden="true">
          {visual.steps.map((_, i) => <span key={i} className={`${styles.dot} ${i <= step ? styles.dotOn : ''}`} />)}
        </div>
        <div className="row" style={{ gap: 10 }}>
          <button type="button" className="btn" onClick={() => setStep(s => s - 1)} disabled={step === 0}>
            ← {t.back}
          </button>
          {step < total - 1 ? (
            <button type="button" className="btn btn-primary" onClick={() => setStep(s => s + 1)}>
              {t.next} →
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={() => setStep(0)}>
              ↺ {t.restart}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/** Wrap the first `part` inside `line` in a highlight span. */
function highlightPart(line: string, part: string, isValue: boolean) {
  const i = line.indexOf(part);
  if (i < 0) return line;
  return (
    <>
      {line.slice(0, i)}
      <mark className={isValue ? styles.hlValue : styles.hl} style={{ color: isValue ? undefined : 'inherit' }}>{part}</mark>
      {line.slice(i + part.length)}
    </>
  );
}
