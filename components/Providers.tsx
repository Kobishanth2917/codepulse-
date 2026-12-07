'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { dict, type Lang } from '@/lib/i18n';

type Theme = 'light' | 'dark';

type AppState = {
  theme: Theme;
  toggleTheme: () => void;
  lang: Lang;
  setLang: (l: Lang) => void;
};

const AppContext = createContext<AppState | null>(null);

export function Providers({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>('light');
  const [lang, setLang] = useState<Lang>('en');
  const [ready, setReady] = useState(false);

  // Read the learner's saved choices once, in the browser.
  useEffect(() => {
    try {
      const t = localStorage.getItem('cp-theme');
      if (t === 'light' || t === 'dark') setTheme(t);
      const l = localStorage.getItem('cp-lang');
      if (l === 'en' || l === 'ta' || l === 'si') setLang(l);
    } catch {}
    setReady(true);
  }, []);

  // Apply and remember them whenever they change.
  useEffect(() => {
    if (!ready) return;
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('cp-theme', theme); } catch {}
  }, [theme, ready]);

  useEffect(() => {
    if (!ready) return;
    document.documentElement.lang = lang;
    document.documentElement.dataset.lang = lang;
    try { localStorage.setItem('cp-lang', lang); } catch {}
  }, [lang, ready]);

  return (
    <AppContext.Provider value={{ theme, toggleTheme: () => setTheme(t => (t === 'dark' ? 'light' : 'dark')), lang, setLang }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside <Providers>');
  return ctx;
}

export function useT() {
  return dict[useApp().lang];
}
