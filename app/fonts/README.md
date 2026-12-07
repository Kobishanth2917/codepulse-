# Fonts

These font files are stored in the project so `npm run build` works without internet.
They are loaded in `app/layout.tsx` with `next/font/local`.

| File | Font | Used for | Weights |
| --- | --- | --- | --- |
| `Inter-Variable-latin.woff2` | Inter | Body text | 100–900 |
| `SpaceGrotesk-Variable-latin.woff2` | Space Grotesk | Headings | 500, 700 |
| `JetBrainsMono-Variable-latin.woff2` | JetBrains Mono | Code | 400, 600 |
| `NotoSansTamil-Variable-tamil.woff2` | Noto Sans Tamil | Tamil text | 400, 600, 700 |
| `NotoSansSinhala-Variable-sinhala.woff2` | Noto Sans Sinhala | Sinhala text | 400, 600, 700 |

Each file is a variable font (one file holds every weight). The Latin files contain
Latin letters only; the Tamil and Sinhala files contain only Tamil / Sinhala letters.
English words inside Tamil or Sinhala sentences use Inter.

Downloaded from Google Fonts (fonts.googleapis.com, December 2026).
All five fonts are free under the SIL Open Font License 1.1:
https://openfontlicense.org

To update a font, download the new `.woff2` from Google Fonts, replace the file here
with the same name, and run `npm run build`.
