'use client';

import { useApp, useT } from '@/components/Providers';
import { games, levels, samples } from '@/lib/i18n';
import { Logo, NAV } from './Navbar';

export function LearningPath() {
  const t = useT();
  return (
    <section style={{ borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', background: 'var(--surface-2)' }}>
      <div className="container" style={{ padding: '36px 24px' }}>
        <p style={{ margin: '0 0 18px', fontSize: 14, fontWeight: 600, color: 'var(--muted)' }}>{t.pathTitle}</p>
        <ol className="row" style={{ listStyle: 'none', margin: 0, padding: 0, gap: 12 }}>
          {t.path.map((label, i) => (
            <li key={i} className="card3d anim-up" style={{ flex: '1 1 160px', display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', borderRadius: 14, animationDelay: `${i * 0.08}s` }}>
              <span style={{ width: 32, height: 32, flex: 'none', borderRadius: '50%', background: 'var(--primary)', color: 'var(--on-primary)', display: 'grid', placeItems: 'center', fontWeight: 700 }}>{i + 1}</span>
              <span style={{ fontWeight: 600 }}>{label}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Features() {
  const t = useT();
  const tags = [
    { bg: 'var(--pink-bg)', fg: 'var(--pink-text)' },
    { bg: 'var(--lav-bg)', fg: 'var(--lav-text)' },
    { bg: 'var(--teal-bg)', fg: 'var(--teal-text)' },
  ];
  return (
    <section id="lesson" className="section">
      <div className="container">
        <h2 className="title">{t.stepsTitle}</h2>
        <p className="lead">{t.stepsSub}</p>
        <div className="row" style={{ gap: 20 }}>
          {t.features.map((f, i) => (
            <article key={i} className="card3d" style={{ flex: '1 1 300px', padding: 28 }}>
              <span className="pill" style={{ background: tags[i].bg, color: tags[i].fg, marginBottom: 16 }}>{f.tag}</span>
              <h3 style={{ fontSize: 23, margin: '0 0 10px' }}>{f.title}</h3>
              <p style={{ margin: 0, color: 'var(--muted)' }}>{f.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Levels() {
  const t = useT();
  return (
    <section id="courses" className="section section-sky">
      <div className="container">
        <h2 className="title">{t.levelsTitle}</h2>
        <p className="lead">{t.levelsSub}</p>
        <div className="row" style={{ gap: 14 }}>
          {levels.map(([name, count], i) => {
            const star = i === 5;
            return (
              <a key={name} href={star ? '/learn/cpp/pointers-3d/' : NAV.courses} className="card3d" style={{ flex: '1 1 210px', padding: 20, borderRadius: 16, border: star ? '2px solid var(--pink)' : undefined }}>
                <p style={{ margin: '0 0 6px', fontSize: 13, color: 'var(--muted)' }}>{t.level(i + 1, count)}</p>
                <p style={{ margin: 0, fontWeight: 600, fontSize: 17 }}>{name}</p>
                {star && <p style={{ margin: '8px 0 0', fontSize: 13, color: 'var(--pink-text)', fontWeight: 600 }}>{t.signature}</p>}
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function Games() {
  const t = useT();
  return (
    <section id="games" className="section">
      <div className="container row" style={{ gap: 48, alignItems: 'center' }}>
        <div style={{ flex: '1 1 420px' }}>
          <h2 className="title">{t.gamesTitle}</h2>
          <p className="lead">{t.gamesSub}</p>
          <div className="row" style={{ gap: 10 }}>
            {games.map(g => <span key={g} className="pill" style={{ background: 'var(--surface)', border: '1px solid var(--border)', fontWeight: 500 }}>{g}</span>)}
          </div>
        </div>
        <div className="row" style={{ flex: '1 1 420px', gap: 14 }}>
          {t.rewards.map((r, i) => (
            <div key={i} className="card3d" style={{ flex: '1 1 180px', padding: 20 }}>
              <span className="pill pill-yellow" style={{ marginBottom: 10 }}>{r.title}</span>
              <p style={{ margin: 0, color: 'var(--muted)', fontSize: 15 }}>{r.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Languages() {
  const t = useT();
  const { lang, setLang } = useApp();
  const fonts = { en: 'var(--font-inter)', ta: 'var(--font-tamil)', si: 'var(--font-sinhala)' };
  return (
    <section className="section section-blush">
      <div className="container">
        <h2 className="title">{t.langTitle}</h2>
        <p className="lead">{t.langSub}</p>
        <div className="row">
          {samples.map(s => (
            <button key={s.lang} onClick={() => setLang(s.lang)} aria-pressed={lang === s.lang} className="card3d"
              style={{ flex: '1 1 300px', textAlign: 'left', padding: 24, color: 'var(--ink)', border: lang === s.lang ? '2px solid var(--primary)' : undefined }}>
              <span style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--muted)', marginBottom: 8, fontFamily: fonts[s.lang] }}>{s.label}</span>
              <span style={{ display: 'block', fontSize: 17, fontFamily: fonts[s.lang] }}>{s.text}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Certificate() {
  const t = useT();
  return (
    <section id="certificates" className="section">
      <div className="container row" style={{ gap: 48, alignItems: 'center' }}>
        <div style={{ flex: '1 1 420px' }}>
          <h2 className="title">{t.certTitle}</h2>
          <p className="lead">{t.certSub}</p>
          <a href={NAV.start} className="btn btn-primary btn-lg">{t.certCta}</a>
        </div>
        <div className="card3d" style={{ flex: '1 1 420px', padding: 36, background: '#fffdf6', color: '#1e2346', borderColor: '#e8e2cf' }}>
          <p className="mono" style={{ margin: 0, fontSize: 13, color: '#5a6088' }}>CODEPULSE CERTIFICATE</p>
          <p style={{ margin: '16px 0 4px', fontFamily: 'var(--font-grotesk)', fontSize: 30, fontWeight: 700 }}>Learner name</p>
          <p style={{ margin: '0 0 24px', color: '#3a4060' }}>has completed <b>C++ from Basics to STL</b></p>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16 }}>
            <p className="mono" style={{ margin: 0, fontSize: 13, color: '#3a4060' }}>ID: CP-CPP-7K3Q-92XD<br />codepulse.lk/verify</p>
            <div role="img" aria-label="QR code placeholder" style={{ width: 72, height: 72, borderRadius: 6, background: 'repeating-linear-gradient(90deg,#1e2346 0 6px,transparent 6px 10px),repeating-linear-gradient(0deg,#1e2346 0 6px,transparent 6px 10px)', opacity: 0.85 }} />
          </div>
          <p style={{ margin: '14px 0 0', fontSize: 12, color: '#5a6088' }}>Sample certificate</p>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  const t = useT();
  return (
    <footer style={{ borderTop: '1px solid var(--border)', background: 'var(--surface-2)' }}>
      <div className="container" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 16, padding: '28px 24px', color: 'var(--muted)', fontSize: 14 }}>
        <Logo />
        <span>{t.h1a} {t.h1b}</span>
        <nav aria-label="Footer" style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 18px' }}>
          <a href={NAV.courses} style={{ padding: '10px 0' }}>{t.nav.courses}</a>
          <a href={NAV.playground} style={{ padding: '10px 0' }}>{t.nav.playground}</a>
          <a href={NAV.certs} style={{ padding: '10px 0' }}>{t.nav.certs}</a>
        </nav>
      </div>
    </footer>
  );
}
