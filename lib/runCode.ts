// Runs C++ code and returns its output.
//
// FOR NOW THIS IS A MOCK: it does not compile anything. It reads simple
// `type name = value;` lines and `cout << ...;` lines and fakes the output.
// Later, replace the body of runCode() with a call to Judge0. Keep the same
// RunResult shape so the lesson page does not need to change.

export type RunResult = {
  ok: boolean;
  output: string;
  /** Error message when ok is false. */
  error?: string;
  /** True while this is the fake runner. */
  mock: boolean;
};

export async function runCode(source: string): Promise<RunResult> {
  // Remove comments so they do not confuse the simple matching below.
  const code = source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');

  // 1. Find variable assignments like `int score = 10;` or `score = 25;`.
  const vars = new Map<string, string>();
  const assign = /(?:\b(?:int|short|long|double|float|char|bool|string|auto)\s+)?\b([A-Za-z_]\w*)\s*=\s*([^;=]+);/g;
  for (const m of code.matchAll(assign)) {
    vars.set(m[1], literalValue(m[2].trim()));
  }

  // 2. Print every `cout << a << b;` statement.
  let output = '';
  for (const m of code.matchAll(/\bcout\s*<<([^;]*);/g)) {
    for (const raw of m[1].split('<<')) {
      const part = raw.trim();
      if (part === 'endl' || part === '"\\n"' || part === "'\\n'") output += '\n';
      else if (/^".*"$/.test(part)) output += part.slice(1, -1).replace(/\\n/g, '\n');
      else if (/^'.'$/.test(part)) output += part[1];
      else if (/^-?\d+(\.\d+)?$/.test(part)) output += part;
      else if (vars.has(part)) output += vars.get(part);
      else {
        return { ok: false, output, error: `error: '${part}' was not declared in this scope`, mock: true };
      }
    }
  }

  // Pretend the compiler takes a moment.
  await new Promise(r => setTimeout(r, 400));
  return { ok: true, output, mock: true };
}

/** Turn a C++ literal into how cout would print it. */
function literalValue(v: string): string {
  if (/^'.'$/.test(v)) return v[1];
  if (/^".*"$/.test(v)) return v.slice(1, -1);
  if (v === 'true') return '1';
  if (v === 'false') return '0';
  return v;
}
