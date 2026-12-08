import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Outfit, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sans',
  display: 'swap',
});

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-display',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'OmniCine AI Video Generator — 4K Films & Voiceover Studio',
  description:
    'Production-ready AI Video Generator powered by Google Gemini, Veo 3.1, and Replicate. Create 5-second clips to 5-minute multi-scene movies in Hindi and English.',
  openGraph: {
    title: 'OmniCine AI Video Generator — 4K Films & Voiceover Studio',
    description:
      'Create 5-second clips to 5-minute multi-scene AI videos with native Hindi & English voiceover, custom aspect ratios, and instant exports.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'OmniCine AI Video Generator',
    description:
      'Create 5-second clips to 5-minute multi-scene AI videos with native Hindi & English voiceover.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`dark ${plusJakarta.variable} ${outfit.variable} ${jetbrainsMono.variable}`}>
      <body suppressHydrationWarning className="bg-slate-50 dark:bg-[#090A0F] text-slate-900 dark:text-zinc-100 antialiased selection:bg-fuchsia-500/30 selection:text-fuchsia-900 dark:selection:text-fuchsia-100 transition-colors duration-300">
        {children}
      </body>
    </html>
  );
}
