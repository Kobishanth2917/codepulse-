// Checks every link on every page of the running site.
//
//   npm run build && npm run preview      (in one terminal)
//   npm run check-links                   (in another)
//
// Or against another address: node scripts/check-links.mjs http://localhost:3000
//
// It starts at the pages below, follows every <a href> it finds, and checks that:
//   - every linked page returns 200 (not 404, not a redirect)
//   - every #anchor (like /dashboard/#board) exists on the page it points to
// Exit code 1 if anything is broken.

const BASE = (process.argv[2] || 'http://localhost:3000').replace(/\/$/, '');
const START = ['/', '/learn/cpp/', '/dashboard/', '/play/box-it/', '/learn/cpp/pointers-3d/'];

const pages = new Map(); // path -> { status, html }
const links = new Map(); // full link (path#hash) -> Set of pages it appears on

async function load(path) {
  if (pages.has(path)) return pages.get(path);
  let res;
  try {
    res = await fetch(BASE + path, { redirect: 'manual' });
  } catch (e) {
    const page = { status: 'NO RESPONSE', html: '' };
    pages.set(path, page);
    return page;
  }
  const page = { status: res.status, location: res.headers.get('location'), html: res.status === 200 ? await res.text() : '' };
  pages.set(path, page);
  return page;
}

function hrefsIn(html) {
  const out = [];
  for (const m of html.matchAll(/<a\b[^>]*?\shref="([^"]*)"/g)) out.push(m[1].replace(/&amp;/g, '&'));
  return out;
}

// Crawl
const queue = [...START];
const seen = new Set(queue);
while (queue.length) {
  const path = queue.shift();
  const page = await load(path);
  for (const href of hrefsIn(page.html)) {
    if (/^(mailto:|tel:|https?:\/\/(?!localhost))/.test(href)) continue; // external
    const url = new URL(href, BASE + path);
    const key = url.pathname + url.hash;
    if (!links.has(key)) links.set(key, new Set());
    links.get(key).add(path);
    if (!seen.has(url.pathname) && !url.pathname.startsWith('/_next/')) {
      seen.add(url.pathname);
      queue.push(url.pathname);
    }
  }
}

// Check every link
const results = [];
for (const [link, from] of [...links].sort()) {
  const [path, hash] = link.split('#');
  const page = await load(path);
  let problem = '';
  if (page.status !== 200) problem = page.status >= 300 && page.status < 400 ? `redirects to ${page.location}` : `status ${page.status}`;
  else if (link.endsWith('#')) problem = 'empty "#" link';
  else if (hash && !page.html.includes(`id="${hash}"`)) problem = `no element with id="${hash}" on ${path}`;
  results.push({ link, from: [...from], problem });
}

const broken = results.filter(r => r.problem);
console.log(`\nChecked ${results.length} different links found on ${[...pages.keys()].filter(p => pages.get(p).status === 200).length} pages (${BASE})\n`);
for (const r of results) {
  console.log(`${r.problem ? 'BROKEN' : 'ok    '}  ${r.link.padEnd(34)} ${r.problem ? `← ${r.problem}` : ''}   (on ${r.from.length} page${r.from.length > 1 ? 's' : ''})`);
}
console.log(broken.length ? `\n${broken.length} broken link(s).` : '\nAll links work.');
process.exit(broken.length ? 1 : 0);
