'use client';

import { useApp, useT } from '@/components/Providers';
import { BOSS_HREF, COURSE_HREF, lessonHref, level1 } from '@/lib/course';
import { levels } from '@/lib/i18n';
import { badges, certificate, classmates, learner, missions } from '@/lib/mock';
import { bossStatus, lessonStatuses, nextUnfinished, useProgress } from '@/lib/progress';
import styles from './Dashboard.module.css';

// Mock learner (name, streak, badges, classmates) from lib/mock.ts.
// XP and finished lessons are the real progress saved in this browser (lib/progress.ts).
export default function Dashboard() {
  const t = useT().dash;
  const { lang } = useApp();
  const { xp: browserXp, done, unlockAll } = useProgress();

  const totalXp = browserXp;
  const lessonsDone = lessonStatuses(done).filter(s => s === 'done').length;
  const next = nextUnfinished(done); // undefined when all of Level 1 is done
  const boss = bossStatus(done, unlockAll);
  // Mock badges, plus the ones really earned in this browser (e.g. 'badge:level-1-boss').
  const myBadges = badges.map(b => ({ ...b, earned: b.earned || done.includes(`badge:${b.id}`) }));
  const levelTotal = levels.length;

  return (
    <div className={`container ${styles.wrap}`}>
      {/* Welcome */}
      <div className={styles.hello}>
        <div>
          <h1 className={styles.h1}>{t.welcome(learner.name)}</h1>
          <p className={styles.streakLine}><span aria-hidden="true">🔥 </span>{t.streakLine(learner.streakDays)}</p>
        </div>
      </div>

      {/* 4 stat cards */}
      <h2 className="sr-only">{t.statsLabel}</h2>
      <ul className={styles.stats}>
        <Stat icon="⚡" iconClass={styles.iconXp} label={t.totalXp} value={totalXp.toLocaleString('en')} />
        <Stat icon="🎯" iconClass={styles.iconLevel} label={t.level} value={String(learner.currentLevel)} sub={`/ ${levelTotal}`} />
        <Stat icon="🔥" iconClass={styles.iconStreak} label={t.streak} value={t.days(learner.streakDays)} />
        <Stat icon="📘" iconClass={styles.iconLessons} label={t.lessons} value={`${lessonsDone}`} sub={`/ ${learner.totalLessons}`} />
      </ul>

      <div className={styles.grid}>
        <div className={styles.col}>
          {/* Continue */}
          <section className={`card3d ${styles.continue}`} aria-labelledby="continue-title">
            <div className={styles.continueBody}>
              <p className={styles.continueKicker}>{t.continueTitle}</p>
              <h2 className={styles.continueTitle} id="continue-title">{next ? next.title[lang] : boss === 'open' ? `⚔️ ${t.bossTitle}` : `${levels[0][0]} ✓`}</h2>
              <p className={styles.continueCrumb}>
                {next ? t.lessonCrumb(learner.currentLevel, next.number, level1.length) : t.lessonsCount(level1.length, level1.length)}
              </p>
            </div>
            <a href={next ? lessonHref(next.slug) : boss === 'open' ? BOSS_HREF : COURSE_HREF} className={`btn btn-lg ${styles.continueBtn}`}>{t.continueBtn} →</a>
          </section>

          {/* Levels */}
          <section className={`card3d ${styles.card}`} aria-labelledby="levels-title">
            <div className={styles.cardHead}>
              <h2 className={styles.cardTitle} id="levels-title">{t.levelsTitle}</h2>
            </div>
            <ol className={styles.levels}>
              {levels.map(([name, count], i) => {
                const doneHere = i === 0 ? Math.min(lessonsDone, count) : 0;
                return (
                  <li key={name}>
                    <div className={styles.levelTop}>
                      <span className={styles.levelName}>
                        <span className={styles.levelNum}>{t.levelRow(i + 1)} · </span>{name}
                        {i === 5 && <span className={styles.levelStar} aria-hidden="true"> ★</span>}
                      </span>
                      <span className={styles.levelCount}>{t.lessonsCount(doneHere, count)}</span>
                    </div>
                    <Bar value={doneHere} max={count} label={`${t.levelRow(i + 1)}: ${t.lessonsCount(doneHere, count)}`} />
                  </li>
                );
              })}
            </ol>
          </section>

          {/* Badges */}
          <section className={`card3d ${styles.card}`} aria-labelledby="badges-title">
            <div className={styles.cardHead}>
              <h2 className={styles.cardTitle} id="badges-title">{t.badgesTitle}</h2>
              <span className={styles.cardMeta}>{t.badgesCount(myBadges.filter(b => b.earned).length, myBadges.length)}</span>
            </div>
            <ul className={styles.badges}>
              {myBadges.map(b => (
                <li key={b.id} className={`${styles.badge} ${b.earned ? '' : styles.badgeLocked}`}>
                  <div className={styles.badgeIcon} aria-hidden="true">{b.earned ? b.icon : '🔒'}</div>
                  <p className={styles.badgeTitle}>
                    {b.title[lang]}
                    {!b.earned && <span className="sr-only"> ({t.locked})</span>}
                  </p>
                  <p className={styles.badgeHow}>{b.how[lang]}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className={styles.col}>
          {/* Daily missions */}
          <section className={`card3d ${styles.card}`} aria-labelledby="missions-title">
            <div className={styles.cardHead}>
              <h2 className={styles.cardTitle} id="missions-title">{t.missionsTitle}</h2>
            </div>
            <ul className={styles.missions}>
              {missions.map(m => {
                const raw =
                  m.measure === 'quiz' ? done.filter(d => d.startsWith('quiz:')).length
                  : m.measure === 'game' ? done.filter(d => d.startsWith('game:')).length
                  : browserXp;
                const value = Math.min(raw, m.goal);
                const complete = value >= m.goal;
                return (
                  <li key={m.id}>
                    <div className={styles.missionTop}>
                      <span className={styles.missionTitle}>{m.title[lang]}</span>
                      <span className="pill pill-yellow" style={{ padding: '2px 10px', fontSize: 13 }}>+{m.rewardXp} XP</span>
                    </div>
                    <Bar value={value} max={m.goal} label={m.title[lang]} done={complete} />
                    <div className={styles.missionCount}>
                      <span>{value} / {m.goal}</span>
                      {complete && <span className={styles.missionDone}>✓ {t.missionDone}</span>}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          <Leaderboard totalXp={totalXp} />

          {/* Certificate */}
          <section className={`card3d ${styles.card}`} aria-labelledby="cert-title">
            <div className={styles.cardHead}>
              <h2 className={styles.cardTitle} id="cert-title">
                <span aria-hidden="true">🎓 </span>{t.certTitle}
              </h2>
            </div>
            <ul className={styles.certRows}>
              <li className={styles.certRow}><span>{t.certLessons}</span><span>{lessonsDone} / {learner.totalLessons}</span></li>
              <li className={styles.certRow}><span>{t.certProjects}</span><span>{certificate.miniProjectsDone} / {certificate.miniProjectsTotal}</span></li>
              <li className={styles.certRow}><span>{t.certFinal}</span><span>🔒 {t.certFinalLocked}</span></li>
            </ul>
            {(() => {
              // Lessons, projects and the final assessment each count as one step.
              const steps = learner.totalLessons + certificate.miniProjectsTotal + 1;
              const doneSteps = lessonsDone + certificate.miniProjectsDone;
              const pct = Math.round((doneSteps / steps) * 100);
              return (
                <>
                  <Bar value={doneSteps} max={steps} label={t.certOverall(pct)} />
                  <p className={styles.certOverall}>{t.certOverall(pct)}</p>
                </>
              );
            })()}
          </section>
        </div>
      </div>
    </div>
  );
}

function Stat({ icon, iconClass, label, value, sub }: { icon: string; iconClass: string; label: string; value: string; sub?: string }) {
  return (
    <li className={`card3d ${styles.stat}`}>
      <span className={`${styles.statIcon} ${iconClass}`} aria-hidden="true">{icon}</span>
      <div>
        <p className={styles.statLabel}>{label}</p>
        <p className={styles.statValue}>
          {value} {sub && <span className={styles.statSub}>{sub}</span>}
        </p>
      </div>
    </li>
  );
}

function Bar({ value, max, label, done }: { value: number; max: number; label: string; done?: boolean }) {
  return (
    <div className={styles.bar} role="progressbar" aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} aria-label={label}>
      <div className={`${styles.barFill} ${done ? styles.barDone : ''}`} style={{ width: `${max ? (value / max) * 100 : 0}%` }} />
    </div>
  );
}

function Leaderboard({ totalXp }: { totalXp: number }) {
  const t = useT().dash;
  const rows = [...classmates.map(c => ({ ...c, you: false })), { name: t.you, xp: totalXp, you: true }]
    .sort((a, b) => b.xp - a.xp)
    .map((r, i) => ({ ...r, rank: i + 1 }));
  const top = rows.slice(0, 5);
  const me = rows.find(r => r.you)!;
  const showMeBelow = me.rank > 5;

  const row = (r: (typeof rows)[number]) => (
    <li key={r.name} className={`${styles.boardRow} ${r.you ? styles.boardYou : ''}`} aria-current={r.you ? 'true' : undefined}>
      <span className={`${styles.boardRank} ${r.rank === 1 ? styles.rank1 : ''}`}>
        <span className="sr-only">{t.rank} </span>{r.rank}
      </span>
      <span className={styles.boardName}>{r.name}</span>
      <span className={styles.boardXp}>{r.xp} XP</span>
    </li>
  );

  return (
    <section id="board" className={`card3d ${styles.card}`} aria-labelledby="board-title">
      <div className={styles.cardHead}>
        <h2 className={styles.cardTitle} id="board-title">{t.boardTitle}</h2>
      </div>
      <ol className={styles.board}>
        {top.map(row)}
        {showMeBelow && (
          <>
            <li className={styles.boardGap} aria-hidden="true">⋮</li>
            {row(me)}
          </>
        )}
      </ol>
    </section>
  );
}
