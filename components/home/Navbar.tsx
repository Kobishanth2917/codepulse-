'use client';

import { useEffect, useRef, useState } from 'react';
import { useApp, useT } from '@/components/Providers';
import type { Lang } from '@/lib/i18n';

const langs: { id: Lang; label: string; font: string }[] = [
  { id: 'en', label: 'EN', font: 'var(--font-inter)' },
  { id: 'ta', label: 'த', font: 'var(--font-tamil)' },
  { id: 'si', label: 'සි', font: 'var(--font-sinhala)' },
];

// Where the navbar goes. Log in opens the dashboard until real login exists.
export const NAV = {
  courses: '/learn/cpp/',
  playground: '/learn/cpp/variables/#try',
  board: '/dashboard/#board',
  certs: '/#certificates',
  login: '/dashboard/',
  start: '/learn/cpp/what-is-cpp/',
};

const links = [
  { href: NAV.courses, key: 'courses' },
  { href: NAV.playground, key: 'playground' },
  { href: NAV.board, key: 'board' },
  { href: NAV.certs, key: 'certs' },
] as const;

export function Logo() {
  return (
    <a href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, fontFamily: 'var(--font-grotesk)', fontWeight: 700, fontSize: 22 }}>
      <svg width="34" height="34" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="9" fill="var(--primary)" />
        <path className="anim-pulse" d="M5 17h6l3-7 4 13 3-6h6" fill="none" stroke="var(--on-primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      CodePulse
    </a>
  );
}

function ThemeIcon({ dark }: { dark: boolean }) {
  return dark ? (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
  ) : (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
  );
}

export default function Navbar() {
  const { theme, toggleTheme, lang, setLang } = useApp();
  const t = useT();
  const dark = theme === 'dark';
  const [open, setOpen] = useState(false);
  const burgerRef = useRef<HTMLButtonElement>(null);

  // Phone menu: close with Escape (focus goes back to the ☰ button),
  // and close if the screen becomes wide enough for the desktop navbar.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        burgerRef.current?.focus();
      }
    };
    const wide = window.matchMedia('(min-width: 700px)');
    const onWide = () => wide.matches && setOpen(false);
    document.addEventListener('keydown', onKey);
    wide.addEventListener('change', onWide);
    return () => {
      document.removeEventListener('keydown', onKey);
      wide.removeEventListener('change', onWide);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header className="site-header" style={{ position: 'sticky', top: 0, zIndex: 10, background: 'color-mix(in srgb, var(--bg) 85%, transparent)', backdropFilter: 'blur(10px)', borderBottom: '1px solid var(--border)' }}>
      <nav className="container" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 16, paddingTop: 14, paddingBottom: 14 }}>
        <Logo />

        {/* Desktop (700px and wider): unchanged. Hidden on phones by CSS. */}
        <div className="nav-links" style={{ display: 'flex', flexWrap: 'wrap', gap: 26, fontSize: 15, color: 'var(--muted)' }}>
          {links.map(l => <a key={l.key} href={l.href}>{t.nav[l.key]}</a>)}
        </div>

        <div className="nav-actions" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div role="group" aria-label={t.nav.language} style={{ display: 'flex', gap: 6 }}>
            {langs.map(l => (
              <button key={l.id} onClick={() => setLang(l.id)} aria-pressed={lang === l.id}
                className={lang === l.id ? 'btn btn-primary' : 'btn'}
                style={{ minHeight: 40, padding: '0 12px', fontFamily: l.font }}>
                {l.label}
              </button>
            ))}
          </div>

          <button onClick={toggleTheme} className="btn" aria-label={dark ? t.themeToLight : t.themeToDark} style={{ minHeight: 40, width: 44, padding: 0 }}>
            <ThemeIcon dark={dark} />
          </button>

          <a href={NAV.login} style={{ padding: '10px 8px', fontSize: 15, fontWeight: 600 }}>{t.nav.login}</a>
          <a href={NAV.start} className="btn btn-primary" style={{ minHeight: 42 }}>{t.nav.start}</a>
        </div>

        {/* Phones (below 700px): ☰ button. Hidden on desktop by CSS. */}
        <button ref={burgerRef} type="button" className="btn nav-burger"
          aria-label={open ? t.nav.menuClose : t.nav.menuOpen} aria-expanded={open} aria-controls="mobile-menu"
          onClick={() => setOpen(o => !o)}>
          {open ? (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          ) : (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
          )}
        </button>
      </nav>

      {open && (
        <div id="mobile-menu" className="nav-panel container">
          <ul className="nav-panel-links">
            {links.map(l => (
              <li key={l.key}><a href={l.href} onClick={close}>{t.nav[l.key]}</a></li>
            ))}
          </ul>

          <div className="nav-panel-row">
            <div role="group" aria-label={t.nav.language} className="nav-panel-langs">
              {langs.map(l => (
                <button key={l.id} type="button" onClick={() => setLang(l.id)} aria-pressed={lang === l.id}
                  className={lang === l.id ? 'btn btn-primary' : 'btn'} style={{ fontFamily: l.font }}>
                  {l.label}
                </button>
              ))}
            </div>
            <button type="button" onClick={toggleTheme} className="btn nav-panel-theme">
              <ThemeIcon dark={dark} />
              {dark ? t.themeToLight : t.themeToDark}
            </button>
          </div>

          <div className="nav-panel-row">
            <a href={NAV.login} className="btn" onClick={close}>{t.nav.login}</a>
            <a href={NAV.start} className="btn btn-primary" onClick={close}>{t.nav.start}</a>
          </div>
        </div>
      )}
    </header>
  );
}
