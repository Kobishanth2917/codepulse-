'use client';

import { Fragment, useState } from 'react';
import { useT } from '@/components/Providers';
import type { FlowVisual, Lesson, MemoryVisual, SizesVisual } from '@/lib/content';
import styles from './Lesson.module.css';

type Props = { visual: Lesson['behindVisual']; text: Lesson['behind'] };

// Step-by-step "Behind the Scenes" animation. Two kinds of picture:
// - memory: a line of code fills a memory box (reserved → value → name)
// - flow:   a row of stages, one lights up per step (e.g. compiler → linker)
export default function BehindScenes({ visual, text }: Props) {
  const t = useT().lesson;
  const [step, setStep] = useState(0);
  const total = visual.steps.length;

  return (
    <div className={styles.stage}>
      <p className={styles.muted} style={{ marginBottom: 12 }}>{text.intro}</p>

      {visual.kind === 'flow' ? <FlowPicture visual={visual} labels={text.stageLabels} step={step} />
        : visual.kind === 'sizes' ? <SizesPicture visual={visual} step={step} />
        : <MemoryPicture visual={visual} text={text} step={step} />}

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

function FlowPicture({ visual, labels, step }: { visual: FlowVisual; labels?: string[]; step: number }) {
  const current = visual.steps[step];
  return (
    <>
      {visual.code && <pre className={styles.stageLine}><code>{visual.code}</code></pre>}
      <ol className={styles.flow}>
        {visual.stages.map((stage, i) => {
          const active = i === current.stage;
          // A stage is "passed" once a later step has moved beyond it.
          const passed = !active && visual.steps.slice(0, step).some(s => s.stage === i);
          return (
            <Fragment key={i}>
              {i > 0 && <li className={styles.flowArrow} aria-hidden="true">→</li>}
              <li className={`${styles.flowStage} ${active ? styles.flowActive : passed ? styles.flowPassed : ''}`}
                aria-current={active ? 'step' : undefined}>
                <span className={styles.flowNum} aria-hidden="true">{passed ? '✓' : i + 1}</span>
                <span className={styles.flowLabel}>{labels?.[i] ?? stage}</span>
                {active && <span key={step} className={styles.flowChip}>{current.chip}</span>}
              </li>
            </Fragment>
          );
        })}
      </ol>
    </>
  );
}

function SizesPicture({ visual, step }: { visual: SizesVisual; step: number }) {
  const t = useT().lesson;
  const shown = visual.steps[step].show;
  const before = step > 0 ? visual.steps[step - 1].show : -1;
  return (
    <>
      <p className={styles.memLabel}>{t.memoryLabel}</p>
      <ul className={styles.sizes}>
        {visual.rows.map((r, i) => (
          // Hidden rows keep their space so the picture does not jump.
          <li key={r.type} className={`${styles.sizeRow} ${i > shown ? styles.sizeHidden : i > before ? styles.sizeRowNew : ''}`}
            aria-hidden={i > shown || undefined}>
            <code className={styles.sizeCode}>{r.code}</code>
            <span className={styles.sizeBytes} aria-hidden="true">
              {Array.from({ length: r.bytes }, (_, b) => <span key={b} className={styles.sizeByte} style={{ animationDelay: `${b * 0.06}s` }} />)}
            </span>
            <span className={styles.sizeLabel}>{t.bytes(r.bytes)}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

function MemoryPicture({ visual, text, step }: { visual: MemoryVisual; text: Lesson['behind']; step: number }) {
  const t = useT().lesson;
  const current = visual.steps[step];
  // Steps always go reserved → value → name, so "reached" means "at or past".
  const order = ['reserved', 'value', 'name'];
  const reached = (show: string) => order.indexOf(current.show) >= order.indexOf(show);

  return (
    <>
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
    </>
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
