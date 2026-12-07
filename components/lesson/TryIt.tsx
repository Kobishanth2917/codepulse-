'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import type { BeforeMount } from '@monaco-editor/react';
import { useApp, useT } from '@/components/Providers';
import { runCode, type RunResult } from '@/lib/runCode';
import styles from './Lesson.module.css';

// Monaco only works in the browser, so load it there (not on the server).
const Editor = dynamic(() => import('@monaco-editor/react'), { ssr: false });

// Editor colours from the theme table: #1E2346 (light theme), #0E1128 (dark theme).
const defineThemes: BeforeMount = monaco => {
  monaco.editor.defineTheme('cp-light', { base: 'vs-dark', inherit: true, rules: [], colors: { 'editor.background': '#1E2346' } });
  monaco.editor.defineTheme('cp-dark', { base: 'vs-dark', inherit: true, rules: [], colors: { 'editor.background': '#0E1128' } });
};

export default function TryIt({ intro, starter }: { intro: string; starter: string }) {
  const t = useT().lesson;
  const { theme } = useApp();
  const [code, setCode] = useState(starter);
  const [result, setResult] = useState<RunResult | null>(null);
  const [running, setRunning] = useState(false);
  const [editorFailed, setEditorFailed] = useState(false);

  // Monaco downloads its files from a CDN. If that fails (slow or no
  // internet), fall back to a plain text box so the learner can still type.
  useEffect(() => {
    import('@monaco-editor/react')
      .then(m => m.loader.init())
      .catch(() => setEditorFailed(true));
  }, []);

  async function run() {
    setRunning(true);
    try {
      setResult(await runCode(code));
    } finally {
      setRunning(false);
    }
  }

  return (
    <div>
      <p className={styles.muted} style={{ marginBottom: 14 }}>{intro}</p>

      <div className={styles.editorWrap}>
        {editorFailed ? (
          <textarea
            className={styles.editorFallback}
            value={code}
            onChange={e => setCode(e.target.value)}
            aria-label={t.editorLabel}
            spellCheck={false}
          />
        ) : (
          <Editor
            height="260px"
            language="cpp"
            theme={theme === 'dark' ? 'cp-dark' : 'cp-light'}
            value={code}
            onChange={v => setCode(v ?? '')}
            beforeMount={defineThemes}
            loading={<div className={styles.editorLoading}>{t.editorLoading}</div>}
            options={{
              ariaLabel: t.editorLabel,
              fontSize: 15,
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
              automaticLayout: true,
              tabSize: 4,
              padding: { top: 4, bottom: 10 },
            }}
          />
        )}
      </div>

      <div className={styles.runRow}>
        <button type="button" className="btn btn-primary" onClick={run} disabled={running}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4v16l13-8z" /></svg>
          {running ? t.running : t.run}
        </button>
        <button type="button" className="btn" onClick={() => { setCode(starter); setResult(null); }}>
          {t.reset}
        </button>
      </div>

      <p className={styles.outputLabel} id="tryit-output-label">{t.output}</p>
      <pre className={styles.output} aria-labelledby="tryit-output-label" aria-live="polite">
        {!result && <span className={styles.outputEmpty}>{t.outputEmpty}</span>}
        {result?.output}
        {result?.error && <span className={styles.outputError}>{result.error}</span>}
      </pre>
      {result?.mock && <p className={styles.note}>{t.mockNote}</p>}
    </div>
  );
}
