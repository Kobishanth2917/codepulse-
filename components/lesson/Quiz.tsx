'use client';

import { useState } from 'react';
import { useApp, useT } from '@/components/Providers';
import type { Quiz as QuizData, QuizQuestion } from '@/lib/content';
import { rewardOnce } from '@/lib/progress';
import styles from './Lesson.module.css';

export default function Quiz({ quiz, lessonSlug }: { quiz: QuizData; lessonSlug: string }) {
  const t = useT().lesson;
  return (
    <div className={styles.questions}>
      {quiz.questions.map((q, i) => (
        <Question
          key={q.id}
          q={q}
          label={t.question(i + 1, quiz.questions.length)}
          xp={quiz.xpPerQuestion}
          rewardId={`quiz:${lessonSlug}:${q.id}`}
        />
      ))}
    </div>
  );
}

function Question({ q, label, xp, rewardId }: { q: QuizQuestion; label: string; xp: number; rewardId: string }) {
  const t = useT().lesson;
  const { lang } = useApp();
  const [picked, setPicked] = useState<number | null>(null);
  const [earned, setEarned] = useState(false);
  const options = q.optionsText?.[lang] ?? q.options;
  const right = picked === q.answer;
  const headingId = `q-${q.id}`;

  function pick(i: number) {
    setPicked(i);
    // XP is given only the first time this question is answered correctly.
    if (i === q.answer) setEarned(rewardOnce(rewardId, xp));
  }

  return (
    <div role="group" aria-labelledby={headingId}>
      <p className={styles.qCount}>{label}</p>
      <p className={styles.qText} id={headingId}>{q.question[lang]}</p>

      <div className={styles.options}>
        {options.map((opt, i) => {
          const result = picked === i ? (right ? 'right' : 'wrong') : undefined;
          return (
            <button
              key={i}
              type="button"
              className={`btn ${styles.option} ${q.code ? 'mono' : ''}`}
              data-result={result}
              aria-pressed={picked === i}
              aria-disabled={picked !== null}
              onClick={() => picked === null && pick(i)}
            >
              {result === 'right' && <span aria-hidden="true">✓</span>}
              {result === 'wrong' && <span aria-hidden="true">✗</span>}
              {opt}
            </button>
          );
        })}
      </div>

      <div aria-live="polite">
        {picked !== null && (
          <div className={`${styles.feedback} ${right ? styles.feedbackOk : styles.feedbackBad}`}>
            <p>
              <strong>{right ? t.correct : t.wrong}</strong>{' '}
              {right && q.explain[lang]}
            </p>
            {right && earned && <span className="pill pill-yellow">+{xp} {t.xp}</span>}
            {!right && (
              <button type="button" className="btn" onClick={() => setPicked(null)}>
                {t.tryAgain}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
