// Runs C++ code and returns its output.
//
// FOR NOW THIS IS A MOCK: it does not compile anything. It is a tiny
// interpreter for the simple programs in Level 1: variables (with types and
// const), cout, cin >> / getline / cin.ignore(), and int/double arithmetic
// with casts. Later, replace the body of runCode() with a call to Judge0.
// Keep the same RunResult shape so the lesson page does not need to change.

export type RunResult = {
  ok: boolean;
  output: string;
  /** Error message when ok is false. */
  error?: string;
  /** True while this is the fake runner. */
  mock: boolean;
};

type Kind = 'int' | 'double' | 'char' | 'bool' | 'string';
type Value = { kind: Kind; v: number | string };
type Variable = Value & { isConst: boolean };

const TYPES: Record<string, Kind> = {
  int: 'int', short: 'int', long: 'int', unsigned: 'int', double: 'double', float: 'double',
  char: 'char', bool: 'bool', string: 'string', auto: 'int',
};
const SIZES: Record<string, number> = { char: 1, bool: 1, short: 2, int: 4, float: 4, long: 8, double: 8 };

class CppError extends Error {}

export async function runCode(source: string, input = ''): Promise<RunResult> {
  let output = '';
  try {
    output = run(source, input);
  } catch (e) {
    if (!(e instanceof CppError)) throw e;
    return { ok: false, output, error: e.message, mock: true };
  }
  // Pretend the compiler takes a moment.
  await new Promise(r => setTimeout(r, 400));
  return { ok: true, output, mock: true };
}

function run(source: string, input: string): string {
  const vars = new Map<string, Variable>();
  let out = '';
  let pos = 0; // read position in the keyboard input

  for (const raw of statements(stripComments(source))) {
    // Skip lines that are not statements we run: #include, using, int main() {, braces.
    const st = raw.replace(/^[\s{}]+|[\s{}]+$/g, '').replace(/^.*\bmain\s*\(\s*\)\s*\{?/, '').replace(/^[\s{}]+/, '').trim();
    if (!st || st.startsWith('#') || /^using\b/.test(st)) continue;
    if (/^return\b/.test(st)) break;

    let m: RegExpMatchArray | null;
    if ((m = st.match(/^cout\s*<<([\s\S]*)$/))) {
      for (const part of splitTop(m[1], '<<')) out += part.trim() === 'endl' ? '\n' : show(evaluate(part, vars));
    } else if ((m = st.match(/^cin\s*>>([\s\S]*)$/))) {
      for (const name of m[1].split('>>').map(s => s.trim())) {
        const v = lookup(vars, name);
        while (pos < input.length && /\s/.test(input[pos])) pos++;
        if (v.kind === 'char') { set(vars, name, { kind: 'char', v: input[pos] ?? '' }); pos++; continue; }
        let word = '';
        while (pos < input.length && !/\s/.test(input[pos])) word += input[pos++];
        set(vars, name, v.kind === 'string' ? { kind: 'string', v: word } : { kind: 'double', v: Number(word) || 0 });
      }
    } else if ((m = st.match(/^getline\s*\(\s*cin\s*,\s*(\w+)\s*\)$/))) {
      const end = input.indexOf('\n', pos);
      const line = input.slice(pos, end < 0 ? undefined : end);
      pos = end < 0 ? input.length : end + 1;
      set(vars, m[1], { kind: 'string', v: line.replace(/\r$/, '') });
    } else if (/^cin\s*\.\s*ignore\s*\(\s*\)$/.test(st)) {
      pos++;
    } else if ((m = st.match(/^(const\s+)?(?:std::)?(int|short|long|unsigned|double|float|char|bool|string|auto)\s+([\s\S]+)$/))) {
      for (const decl of splitTop(m[3], ',')) {
        const d = decl.match(/^\s*(\w+)\s*(?:=\s*([\s\S]+))?$/);
        if (!d) throw new CppError(`error: expected a variable name in '${st}'`);
        if (m[1] && !d[2]) throw new CppError(`error: uninitialized 'const ${d[1]}'`);
        const kind = TYPES[m[2]];
        const init = d[2] ? evaluate(d[2], vars) : null;
        // auto takes the type of its value; other types convert (int x = 3.9 keeps 3).
        const value = init ? (m[2] === 'auto' ? init : convert(init, kind)) : { kind, v: kind === 'string' ? '' : 0 };
        vars.set(d[1], { ...value, isConst: !!m[1] });
      }
    } else if ((m = st.match(/^(\w+)\s*(\+\+|--)$|^(\+\+|--)\s*(\w+)$/))) {
      const name = m[1] ?? m[4];
      const op = m[2] ?? m[3];
      const v = lookup(vars, name);
      if (v.isConst) throw new CppError(`error: ${op === '++' ? 'increment' : 'decrement'} of read-only variable '${name}'`);
      set(vars, name, { kind: v.kind, v: Number(v.v) + (op === '++' ? 1 : -1) });
    } else if ((m = st.match(/^(\w+)\s*([+\-*/]?)=\s*([\s\S]+)$/))) {
      const v = lookup(vars, m[1]);
      if (v.isConst) throw new CppError(`error: assignment of read-only variable '${m[1]}'`);
      const rhs = m[2] ? evaluate(`${m[1]} ${m[2]} (${m[3]})`, vars) : evaluate(m[3], vars);
      set(vars, m[1], rhs);
    } else {
      throw new CppError(`This preview cannot run this line yet: ${st}`);
    }
  }
  return out;
}

// ---------- Variables ----------

function lookup(vars: Map<string, Variable>, name: string): Variable {
  const v = vars.get(name);
  if (!v) throw new CppError(`error: '${name}' was not declared in this scope`);
  return v;
}

/** Store a value, converted to the variable's own type (so int x = 3.9 keeps 3). */
function set(vars: Map<string, Variable>, name: string, value: Value) {
  const v = lookup(vars, name);
  vars.set(name, { ...convert(value, v.kind), isConst: v.isConst });
}

function convert(value: Value, kind: Kind): Value {
  if (kind === 'string') return { kind, v: String(value.v) };
  if (value.kind === 'string') throw new CppError(`error: cannot convert 'string' to '${kind}'`);
  const n = typeof value.v === 'string' ? value.v.charCodeAt(0) || 0 : value.v;
  if (kind === 'int') return { kind, v: Math.trunc(n) };
  if (kind === 'bool') return { kind, v: n ? 1 : 0 };
  if (kind === 'char') return { kind, v: typeof value.v === 'string' ? value.v : String.fromCharCode(Math.trunc(n)) };
  return { kind: 'double', v: n };
}

/** How cout prints a value. */
function show(value: Value): string {
  if (value.kind === 'string' || value.kind === 'char') return String(value.v);
  const n = Number(value.v);
  if (value.kind === 'double') {
    // cout prints doubles with up to 6 significant digits and no trailing zeros.
    return String(Number(n.toPrecision(6)));
  }
  return String(n);
}

// ---------- Expressions ----------

function evaluate(expr: string, vars: Map<string, Variable>): Value {
  const tokens = tokenize(expr);
  let i = 0;
  const peek = () => tokens[i];
  const next = () => tokens[i++];

  function primary(): Value {
    const t = next();
    if (t === undefined) throw new CppError(`error: expected an expression in '${expr.trim()}'`);
    if (t === '(') {
      // A cast like (int)3.9 or (double)7, or just brackets.
      if (TYPES[peek()] && tokens[i + 1] === ')') {
        const kind = TYPES[next()];
        next();
        return convert(unary(), kind);
      }
      const v = sum();
      if (next() !== ')') throw new CppError(`error: expected ')' in '${expr.trim()}'`);
      return v;
    }
    if (t === 'static_cast') {
      next(); // <
      const kind = TYPES[next()];
      next(); next(); // > (
      const v = sum();
      next(); // )
      return convert(v, kind);
    }
    if (t === 'sizeof') {
      next();
      const type = next();
      next();
      return { kind: 'int', v: SIZES[type] ?? 4 };
    }
    if (/^\d/.test(t) || /^\.\d/.test(t)) {
      return /[.eE]/.test(t) ? { kind: 'double', v: parseFloat(t) } : { kind: 'int', v: parseInt(t, 10) };
    }
    if (t.startsWith('"')) return { kind: 'string', v: unescape(t.slice(1, -1)) };
    if (t.startsWith("'")) return { kind: 'char', v: unescape(t.slice(1, -1)) };
    if (t === 'true' || t === 'false') return { kind: 'bool', v: t === 'true' ? 1 : 0 };
    if (/^\w+$/.test(t)) {
      const v = lookup(vars, t);
      return { kind: v.kind, v: v.v };
    }
    throw new CppError(`error: unexpected '${t}' in '${expr.trim()}'`);
  }

  function unary(): Value {
    if (peek() === '-') {
      next();
      const v = unary();
      return { kind: v.kind === 'double' ? 'double' : 'int', v: -toNumber(v) };
    }
    return primary();
  }

  function product(): Value {
    let left = unary();
    while (peek() === '*' || peek() === '/' || peek() === '%') {
      const op = next();
      left = arith(left, op, unary());
    }
    return left;
  }

  function sum(): Value {
    let left = product();
    while (peek() === '+' || peek() === '-') {
      const op = next();
      left = arith(left, op, product());
    }
    return left;
  }

  const result = sum();
  if (i < tokens.length) throw new CppError(`error: unexpected '${tokens[i]}' in '${expr.trim()}'`);
  return result;
}

function toNumber(v: Value): number {
  if (v.kind === 'string') throw new CppError("error: can't do maths with a string here");
  return typeof v.v === 'string' ? v.v.charCodeAt(0) || 0 : v.v;
}

/** + - * / % with C++ rules: int op int stays int (7 / 2 = 3); a double anywhere makes a double. */
function arith(a: Value, op: string, b: Value): Value {
  if (op === '+' && (a.kind === 'string' || b.kind === 'string')) {
    return { kind: 'string', v: String(a.v) + String(b.v) };
  }
  const x = toNumber(a), y = toNumber(b);
  const isDouble = a.kind === 'double' || b.kind === 'double';
  if ((op === '/' || op === '%') && y === 0 && !isDouble) throw new CppError('error: division by zero');
  let r = op === '+' ? x + y : op === '-' ? x - y : op === '*' ? x * y : op === '/' ? x / y : x % y;
  if (!isDouble) r = Math.trunc(r);
  return { kind: isDouble ? 'double' : 'int', v: r };
}

function tokenize(expr: string): string[] {
  const re = /\s*("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\d+\.?\d*(?:[eE][+-]?\d+)?|\.\d+|\w+|[()+\-*/%<>,])/g;
  const tokens: string[] = [];
  let m: RegExpExecArray | null;
  let last = 0;
  while ((m = re.exec(expr))) {
    if (m.index !== last && expr.slice(last, m.index).trim()) break;
    tokens.push(m[1]);
    last = re.lastIndex;
  }
  if (expr.slice(last).trim()) throw new CppError(`error: unexpected '${expr.slice(last).trim()}'`);
  return tokens.map(t => t.replace(/^std::/, ''));
}

function unescape(s: string) {
  return s.replace(/\\(.)/g, (_, c: string) => (c === 'n' ? '\n' : c === 't' ? '\t' : c));
}

// ---------- Splitting the source ----------

/** Remove // and /* *\/ comments, but not inside "strings" or 'c'. */
function stripComments(src: string): string {
  let out = '';
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (c === '"' || c === "'") {
      let j = i + 1;
      while (j < src.length && src[j] !== c && src[j] !== '\n') j += src[j] === '\\' ? 2 : 1;
      out += src.slice(i, j + 1);
      i = j;
    } else if (c === '/' && src[i + 1] === '/') {
      while (i < src.length && src[i] !== '\n') i++;
      out += '\n';
    } else if (c === '/' && src[i + 1] === '*') {
      const end = src.indexOf('*/', i + 2);
      i = end < 0 ? src.length : end + 1;
      out += ' ';
    } else {
      out += c;
    }
  }
  // Drop #include lines here, so they never join the next statement.
  return out.replace(/std::/g, '').replace(/^\s*#.*$/gm, '');
}

/** Split on `sep` but not inside quotes or brackets. */
function splitTop(s: string, sep: string): string[] {
  const parts: string[] = [];
  let depth = 0, quote = '', cur = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quote) {
      cur += c;
      if (c === '\\') cur += s[++i] ?? '';
      else if (c === quote) quote = '';
    } else if (c === '"' || c === "'") { quote = c; cur += c; }
    else if (c === '(' || c === '<' && sep !== '<<' && /static_cast$/.test(cur)) { depth++; cur += c; }
    else if (c === ')' || c === '>' && depth > 0 && sep !== '<<') { depth--; cur += c; }
    else if (depth === 0 && s.startsWith(sep, i)) { parts.push(cur); cur = ''; i += sep.length - 1; }
    else cur += c;
  }
  parts.push(cur);
  return parts.filter(p => p.trim() !== '');
}

/** Statements end with ; (outside quotes). Lines without ; like `int main() {` are passed too. */
function statements(src: string): string[] {
  return splitTop(src, ';').flatMap(s => s.split(/\n(?=\s*#)/)).map(s => s.trim()).filter(Boolean);
}
