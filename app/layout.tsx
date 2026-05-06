import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AI Detective — Solve Cases. Uncover Truth.',
  description:
    'An immersive AI-powered detective investigation game. Analyze evidence, interrogate suspects, and crack cases in a premium dark-noir experience.',
  keywords: ['detective game', 'mystery', 'AI game', 'interactive fiction', 'puzzle'],
  openGraph: {
    title: 'AI Detective',
    description: 'Solve cases. Interrogate suspects. Uncover the truth.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <div className="noise-overlay" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
