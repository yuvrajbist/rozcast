import type { Metadata } from 'next';
import { dmSerifDisplay, sora } from './fonts';

import './globals.css';

export const metadata: Metadata = {
  title: 'Rozcast',
  description: 'Your morning news, as a podcast.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${dmSerifDisplay.variable} ${sora.variable}`}
    >
      <body className="bg-background text-foreground antialiased">
        {children}
      </body>
    </html>
  );
}