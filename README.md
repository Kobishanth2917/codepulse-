# CodePulse – Homepage (Next.js)

Don't just learn code. Understand it.

This is the first version of the CodePulse website: the homepage with
- English / தமிழ் / සිංහල language switch (remembered in the browser)
- Light (lavender) and dark (indigo) themes (remembered in the browser)
- 3D-style cards and press-down buttons
- A CSS 3D memory animation in the hero
- Animations that switch off for people who turn on "reduce motion"

## Open it in Antigravity

1. Extract `codepulse-web.zip` somewhere easy, e.g. `Documents\codepulse-web`.
2. Open Antigravity → **File → Open Folder…** → choose the `codepulse-web` folder.
3. Open the terminal in Antigravity (**Terminal → New Terminal**) and run:

   ```bash
   npm install
   npm run dev
   ```

4. Open http://localhost:3000 in your browser.

You need **Node.js 18.18 or newer** (check with `node -v`).

## Build for hosting (AWS Amplify)

The site is built as a **standalone** Next.js app (`output: 'standalone'` in
`next.config.mjs`). AWS Amplify's Next.js adapter needs this: it runs the build itself,
so there is no `amplify.yml` in this project.

`npm run build` creates `.next/standalone/`: a small Node server (`server.js`) with only
the files the site needs.

To try the production build on your own computer:

```bash
npm run build      # creates .next/standalone
npm run preview    # copies .next/static next to the server, then starts it
```

Then open http://localhost:3000. (`npm run dev` is still the way to work on the site.)

In Amplify, connect the GitHub repo and choose the `tryrun` branch.

## Where things are

| File | What it does |
| --- | --- |
| `app/page.tsx` | The homepage: puts all sections in order |
| `app/layout.tsx` | Fonts (Inter, Space Grotesk, JetBrains Mono, Noto Sans Tamil, Noto Sans Sinhala) and the theme script |
| `app/globals.css` | **All colours** for light and dark themes, 3D cards, buttons, animations |
| `lib/i18n.ts` | **All text** in English, Tamil and Sinhala |
| `components/Providers.tsx` | Remembers the chosen theme and language |
| `components/home/Navbar.tsx` | Logo, menu, language buttons, theme button |
| `components/home/Hero.tsx` | Big heading + code card |
| `components/home/Memory3D.tsx` | The 3D memory slots animation |
| `components/home/Sections.tsx` | Learning path, 7 steps, levels, games, languages, certificate, footer |
| `app/learn/cpp/variables/page.tsx` | Lesson 5 (Variables) page – loads the content files below |
| `content/cpp/05-variables/` | Lesson text (`en.json`, `ta.json`, `si.json`) and quiz (`quiz.json`). Code lives only in `en.json` |
| `components/lesson/` | Lesson parts: sidebar, Behind the Scenes stepper, Try It editor, quiz |
| `lib/content.ts` | Types for lesson and quiz content files |
| `lib/course.ts` | Course outline (Level 1 lesson titles) |
| `lib/progress.ts` | XP saved in the browser (localStorage) |
| `app/play/box-it/page.tsx` | Box It game page |
| `components/games/MemoryBuilder.tsx` | Memory Builder game – reads its puzzle from a `game.json` file |
| `content/cpp/05-variables/game.json` | Box It puzzle: variables, memory boxes, XP, lives |
| `app/dashboard/page.tsx` | Learner dashboard page |
| `components/dashboard/Dashboard.tsx` | Stats, continue card, levels, badges, missions, leaderboard, certificate |
| `lib/mock.ts` | Mock learner, badges, missions and classmates (until Supabase) |
| `app/learn/cpp/pointers-3d/page.tsx` | 3D pointers page |
| `components/scene/ramScene.ts` | The three.js RAM stick: chips, pointer arrow, spark, camera |
| `components/scene/Pointers3D.tsx` | Code stepper + output around the 3D scene; friendly message if WebGL fails. In `npm run dev` only, open `/learn/cpp/pointers-3d?no3d=1` to see that message |
| `content/cpp/pointers-3d/` | Code, chip addresses and step explanations (`en.json`, `ta.json`, `si.json`) |
| `lib/runCode.ts` | Runs C++ code – **a mock for now**, swap in Judge0 later |

## Colour palette

| Role | Light | Dark |
| --- | --- | --- |
| Background | `#ECEBFA` lavender | `#141833` indigo |
| Cards | `#FFFFFF` | `#1E2347` |
| Buttons / links | `#4A64B5` | `#93B5EC` |
| int values | teal `#4FBFCE` | `#7FD9E3` |
| Pointers | pink `#E86BA3` | `#F09BC2` |
| XP | yellow `#F2E68A` | `#F2E68A` |
| Levels / badges | lavender `#A3A3DA` | `#B9B5EA` |

To change a colour, edit the variables at the top of `app/globals.css`.

## Next steps

- Lesson page (Variables) with Behind the Scenes steps, live editor and quiz
- Box It game (Memory Builder)
- Learner dashboard
- Supabase login and progress, Judge0 code runner (see the Technical Plan)

The Tamil and Sinhala text should be checked by a native speaker before launch.
