import type { ReactNode } from 'react';
import styles from './Lesson.module.css';

// A very small C++ highlighter. Keywords are blue, values (numbers,
// characters, strings) are teal (teal always means "value" in CodePulse).
const TOKENS =
  /(\/\/.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\b\d+(?:\.\d+)?\b)|\b(int|double|char|short|long|float|bool|void|return|using|namespace|std|cout|cin|endl|include|const|auto|if|else|for|while)\b/gm;

export function highlight(code: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of code.matchAll(TOKENS)) {
    const i = m.index ?? 0;
    if (i > last) out.push(code.slice(last, i));
    const cls = m[1] ? styles.tkComment : m[2] ? styles.tkValue : styles.tkKeyword;
    out.push(<span key={i} className={cls}>{m[0]}</span>);
    last = i + m[0].length;
  }
  if (last < code.length) out.push(code.slice(last));
  return out;
}

export default function CodeBlock({ code }: { code: string }) {
  return (
    <pre className={styles.codeBlock}>
      <code>{highlight(code)}</code>
    </pre>
  );
}
