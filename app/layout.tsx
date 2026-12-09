import type { Metadata } from 'next';
import localFont from 'next/font/local';
import DevUnlock from '@/components/DevUnlock';
import { Providers } from '@/components/Providers';
import './globals.css';

// Fonts live in app/fonts/ so building needs no internet (see app/fonts/README.md).
// Each file is a variable font, so one file covers all the weights listed.
const inter = localFont({ src: './fonts/Inter-Variable-latin.woff2', weight: '100 900', variable: '--font-inter', display: 'swap' });
const grotesk = localFont({ src: './fonts/SpaceGrotesk-Variable-latin.woff2', weight: '500 700', variable: '--font-grotesk', display: 'swap' });
const mono = localFont({ src: './fonts/JetBrainsMono-Variable-latin.woff2', weight: '400 600', variable: '--font-mono', display: 'swap' });
const tamil = localFont({ src: './fonts/NotoSansTamil-Variable-tamil.woff2', weight: '400 700', variable: '--font-tamil', display: 'swap' });
const sinhala = localFont({ src: './fonts/NotoSansSinhala-Variable-sinhala.woff2', weight: '400 700', variable: '--font-sinhala', display: 'swap' });

export const metadata: Metadata = {
  title: 'CodePulse – Don\'t just learn code. Understand it.',
  description: 'Learn C++ with behind-the-scenes animations, a live editor and lesson games, in English, Tamil and Sinhala.',
};

// Runs before the page paints, so a saved dark theme never flashes light.
const themeScript = `try{var t=localStorage.getItem('cp-theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t;var l=localStorage.getItem('cp-lang');if(l)document.documentElement.dataset.lang=l}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning
      className={`${inter.variable} ${grotesk.variable} ${mono.variable} ${tamil.variable} ${sinhala.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {/* Which commit this build came from (view the page source and search for cp-build). */}
        <meta name="cp-build" content={process.env.NEXT_PUBLIC_BUILD_COMMIT} />
      </head>
      <body>
        <Providers>
          {children}
          <DevUnlock />
        </Providers>
      </body>
    </html>
  );
}
