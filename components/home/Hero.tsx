'use client';

import { useApp, useT } from '@/components/Providers';
import Memory3D from './Memory3D';
import { NAV } from './Navbar';

export default function Hero() {
  const t = useT();
  const { lang } = useApp();

  return (
    <section className="container" style={{ display: 'flex', flexWrap: 'wrap', gap: 56, alignItems: 'center', padding: '80px 24px 72px' }}>
      <div className="anim-up" style={{ flex: '1 1 480px' }}>
        <span className="pill pill-lav" style={{ marginBottom: 20 }}>{t.eyebrow}</span>
        <h1 style={{ fontSize: lang === 'en' ? 'clamp(40px, 6vw, 64px)' : 'clamp(32px, 4.5vw, 48px)', lineHeight: 1.1, letterSpacing: -1, marginTop: 20 }}>
          {t.h1a} <span style={{ color: 'var(--primary)' }}>{t.h1b}</span>
        </h1>
        <p style={{ margin: '24px 0 36px', fontSize: 19, color: 'var(--muted)', maxWidth: 560 }}>{t.sub}</p>
        <div className="row" style={{ gap: 14 }}>
          <a href={NAV.start} className="btn btn-primary btn-lg">{t.cta1}</a>
          <a href={NAV.playground} className="btn btn-lg">{t.cta2}</a>
        </div>
      </div>

      <div className="anim-up" style={{ flex: '1 1 440px', background: 'var(--code-bg)', color: '#eef0ff', borderRadius: 20, overflow: 'hidden', boxShadow: '0 8px 0 #0e1128, 0 24px 48px rgba(30,35,70,.25)', animationDelay: '.15s' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 18px', borderBottom: '1px solid #2e3466', fontSize: 13, color: '#a9aed6' }} className="mono">
          <span>variables.cpp</span>
          <span style={{ color: '#f2e68a', fontFamily: 'var(--font-mono), var(--font-tamil), var(--font-sinhala)' }}>{t.behind} · 3D</span>
        </div>
        <pre style={{ margin: 0, padding: '18px 22px 0', fontSize: 18 }}>
          <span style={{ color: '#93b5ec' }}>int</span> score = <span style={{ color: '#f2e68a' }}>10</span>;<span className="anim-caret" style={{ color: '#7fd9e3' }}>▍</span>
        </pre>
        <Memory3D />
        <p style={{ margin: 0, padding: '0 22px 22px', fontSize: 15, color: '#c5c9ea' }}>{t.heroExplain}</p>
      </div>
    </section>
  );
}
