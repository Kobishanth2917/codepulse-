# PROJECT CONTEXT

## What CodePulse is
An interactive platform that teaches C++ from basics to advanced. Tagline: "Don't just learn code. Understand it."
Every lesson shows what happens BEHIND THE SCENES (memory, addresses, CPU, compiler) and where the concept is used in real software, then ends with a short game.
Learning path: Learn → Understand → Practice → Play → Build → Get Certified.
Audience: beginners and students in Sri Lanka.

## Tech stack (keep it simple – my team are beginners)
- Next.js (App Router) + React + TypeScript. Plain CSS with CSS variables in `app/globals.css` (no Tailwind for now).
- Fonts via next/font: Inter (body), Space Grotesk (headings), JetBrains Mono (code), Noto Sans Tamil, Noto Sans Sinhala.
- No backend yet. Use mock data in `lib/mock.ts` and save XP/progress in localStorage (wrapped in try/catch).
- Later (NOT now): Supabase for login/database, Judge0 for running C++ code.
- Ask me before adding any npm package. Allowed when needed: `@monaco-editor/react` (code editor), `three` (3D).

## Three languages
- English, Tamil (தமிழ்), Sinhala (සිංහල). Language switch EN / த / සි in the navbar, remembered in localStorage.
- All UI text lives in `lib/i18n.ts`. Lesson text lives in content files, one per language.
- C++ code and keywords ALWAYS stay in English. Technical terms (variable, pointer, loop, memory) stay in English inside Tamil/Sinhala sentences.
- Mark every Tamil/Sinhala text you write with a `// TODO: native speaker review` comment near it.

## Themes and colours
Light theme is the default. Dark theme via a sun/moon toggle, remembered in localStorage, applied with `data-theme` on <html> (no flash on load).

| Role | Light | Dark |
|---|---|---|
| Page background | #ECEBFA (lavender) | #141833 (indigo) |
| Alternate section backgrounds | #E7F0FC (sky), #FAEEF5 (blush) | #172042, #22193A |
| Cards | #FFFFFF | #1E2347 |
| Text / muted text | #1E2346 / #5A6088 | #EEF0FF / #A9AED6 |
| Primary buttons, links | #4A64B5 (white text, deep edge #33478A) | #93B5EC (text #14244F) |
| int values / memory | teal #4FBFCE, bg #DDF6EF, text #1D6F7A | #7FD9E3 |
| Pointers / addresses | pink #E86BA3, bg #F9E1EE, text #9C2F63 | #F09BC2 |
| XP / rewards | yellow #F2E68A, text #5E5310 | same |
| Levels / badges | lavender #A3A3DA, bg #E2E1F7, text #4B4B95 | #B9B5EA |
| Code editor background | #1E2346 | #0E1128 |

Colour meaning must stay consistent everywhere: teal = value, pink = pointer/address, yellow = XP.

## Look and feel
- "3D" style: cards have a thick bottom edge + soft shadow (`.card3d`), buttons press down 4px when clicked (`.btn`, `.btn-primary`). These classes already exist in globals.css – reuse them.
- Friendly animations (fade-up, memory slots sliding, glowing active value). Every animation must turn off under `prefers-reduced-motion`.
- Accessibility: real <button>/<a>, labels on inputs, aria-label on icon buttons, 44px touch targets, text contrast at least 4.5:1 in BOTH themes.
- Every page must work on a phone (360px wide) and a desktop.

## Lesson format (every lesson, 7 parts)
1. What – 1–2 sentences
2. Code – short example
3. Behind the Scenes – step-by-step animation of memory/CPU
4. Real-World Use – 3 cards
5. Try It – code editor + Run
6. Quiz – 3–5 questions with instant feedback
7. Play – a 2–3 minute game

## Course: C++ in 10 levels (70 lessons)
1 Getting Started (9) · 2 Operators & Decisions (8) · 3 Loops (5) · 4 Arrays & Strings (6) · 5 Functions (7) · 6 Pointers & Memory (9, signature level) · 7 Structures (3) · 8 OOP (11) · 9 Advanced C++ (6) · 10 STL (6). Each level ends with a boss battle.

## 8 reusable game types
Predict the Output, Memory Builder, Bug Hunt, Step Tracer, Code Order, Path Runner, Sort & Match, Builder Challenge.
Build each game ONCE as a component that reads its puzzle from a content file, so 70 lessons need only 8 game components.

## Content structure
```
content/cpp/05-variables/
  en.json  ta.json  si.json   ← lesson text per language
  quiz.json                   ← questions (text in en/ta/si)
  game.json                   ← { "type": "memory-builder", ...puzzle data }
```
