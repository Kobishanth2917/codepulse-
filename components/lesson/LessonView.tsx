'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Navbar from '@/components/home/Navbar';
import { useApp, useT } from '@/components/Providers';
import { mergeLesson, type Lesson, type LessonText, type Quiz as QuizData } from '@/lib/content';
import type { LessonInfo } from '@/lib/course';
import { useXp } from '@/lib/progress';
import BehindScenes from './BehindScenes';
import CodeBlock from './CodeBlock';
import LessonNav from './LessonNav';
import LessonSidebar from './LessonSidebar';
import Quiz from './Quiz';
import TryIt from './TryIt';
import styles from './Lesson.module.css';

type Props = {
  content: { en: Lesson; ta: LessonText; si: LessonText };
  quiz: QuizData;
  levelLessons: LessonInfo[];
};

// The 7 parts of every lesson, in order. Ids are used for the pill links.
const PART_IDS = ['what', 'code', 'behind', 'real-world', 'try', 'quiz', 'play'] as const;

export default function LessonView({ content, quiz, levelLessons }: Props) {
  const { lang } = useApp();
  const t = useT().lesson;
  const xp = useXp();
  const lesson = lang === 'en' ? content.en : mergeLesson(content.en, content[lang]);
  const active = useActivePart();

  const parts: Record<(typeof PART_IDS)[number], ReactNode> = {
    what: (
      <>
        <p className={styles.what}>{lesson.what}</p>
        <p className={styles.muted}>{lesson.whatMore}</p>
      </>
    ),
    code: (
      <>
        <CodeBlock code={lesson.code} />
        <ul className={styles.codeNotes}>
          {lesson.codeNotes.map(n => (
            <li key={n.line}><code>{n.line}</code><span className={styles.muted}>{n.note}</span></li>
          ))}
        </ul>
      </>
    ),
    behind: <BehindScenes visual={lesson.behindVisual} text={lesson.behind} />,
    'real-world': (
      <div className={styles.cards}>
        {lesson.realWorld.map((c, i) => (
          <article key={i} className={`card3d ${styles.useCard}`}>
            <div className={styles.useIcon}><UseIcon name={c.icon} /></div>
            <h3>{c.title}</h3>
            <p className={styles.muted}>{c.body}</p>
          </article>
        ))}
      </div>
    ),
    try: <TryIt intro={lesson.tryIt.intro} starter={lesson.tryIt.starter} input={lesson.tryIt.input} />,
    quiz: <Quiz quiz={quiz} lessonSlug={lesson.slug} />,
    play: (
      <div className={styles.playCard}>
        <div className={styles.playIcon}>
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
            <rect x="2" y="9" width="4" height="6" rx="1" /><rect x="7" y="9" width="5" height="6" rx="1" /><rect x="13" y="9" width="9" height="6" rx="1" />
          </svg>
        </div>
        <div className={styles.playBody}>
          <h3>{lesson.play.title}</h3>
          <p className={styles.muted}>{lesson.play.body}</p>
          <div className={styles.playMeta}>
            <span className="pill pill-yellow">+{lesson.play.xp} {t.xp}</span>
            <span className="pill pill-lav">{t.playTime}</span>
          </div>
        </div>
        <a href={lesson.play.href} className="btn btn-primary btn-lg">{t.playCta(lesson.play.title)} →</a>
      </div>
    ),
  };

  return (
    <>
      <Navbar />
      <div className={`container ${styles.layout}`}>
        <LessonSidebar level={lesson.level} lessons={levelLessons} currentSlug={lesson.slug} />

        <main>
          <p className={styles.crumb}>{t.levelName(lesson.level)} · {t.lessonOf(lesson.number, levelLessons.length)}</p>
          <div className={styles.headerRow}>
            <h1 className={styles.h1}>{lesson.title}</h1>
            <span className="pill pill-yellow" aria-label={`${xp} ${t.xp}`}>⚡ {xp} {t.xp}</span>
          </div>

          <nav aria-label={t.partsLabel}>
            <ol className={styles.pills}>
              {PART_IDS.map((id, i) => (
                <li key={id}>
                  <a href={`#${id}`} className={styles.pillLink} aria-current={active === id ? 'true' : undefined}>
                    <span className={styles.pillNum}>{i + 1}</span> {t.parts[i]}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className={styles.parts}>
            {PART_IDS.map((id, i) => (
              <section key={id} id={id} aria-labelledby={`${id}-title`} className={`card3d anim-up ${styles.part}`}>
                <div className={styles.partHead}>
                  <span className={styles.partNum} aria-hidden="true">{i + 1}</span>
                  <h2 id={`${id}-title`} className={styles.partTitle}>{t.parts[i]}</h2>
                </div>
                {parts[id]}
              </section>
            ))}
          </div>
          <LessonNav slug={lesson.slug} />
        </main>
      </div>
    </>
  );
}

/** Which lesson part is currently on screen (for highlighting its pill). */
function useActivePart() {
  const [active, setActive] = useState<string>(PART_IDS[0]);
  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        const visible = entries.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-30% 0px -60% 0px' },
    );
    PART_IDS.forEach(id => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);
  return active;
}

function UseIcon({ name }: { name: string }) {
  const common = { width: 26, height: 26, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true };
  if (name === 'game')
    return <svg {...common}><rect x="2" y="7" width="20" height="11" rx="5" /><path d="M7 11v3M5.5 12.5h3M15 12h.01M18 13h.01" /></svg>;
  if (name === 'bank')
    return <svg {...common}><path d="M3 10 12 4l9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18" /></svg>;
  if (name === 'browser')
    return <svg {...common}><rect x="2" y="4" width="20" height="16" rx="3" /><path d="M2 9h20M6 6.5h.01M9 6.5h.01" /></svg>;
  if (name === 'database')
    return <svg {...common}><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" /></svg>;
  if (name === 'chip')
    return <svg {...common}><rect x="6" y="6" width="12" height="12" rx="2" /><path d="M10 10h4v4h-4zM9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" /></svg>;
  if (name === 'terminal')
    return <svg {...common}><rect x="2" y="4" width="20" height="16" rx="3" /><path d="m6 9 3 3-3 3M12 15h5" /></svg>;
  if (name === 'check')
    return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></svg>;
  if (name === 'doc')
    return <svg {...common}><path d="M6 2h9l5 5v15H6z" /><path d="M14 2v6h6M9 13h8M9 17h6" /></svg>;
  if (name === 'app')
    return <svg {...common}><rect x="6" y="2" width="12" height="20" rx="3" /><path d="M11 18h2" /></svg>;
  return <svg {...common}><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" /></svg>;
}
