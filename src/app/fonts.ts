import { DM_Serif_Display, Sora } from 'next/font/google';

export const dmSerifDisplay = DM_Serif_Display({
  subsets: ['latin'],
  weight: '400', // Required for non-variable fonts
  variable: '--font-dm-serif', // for Tailwind usage
});

export const sora = Sora({
  subsets: ['latin'],
  variable: '--font-sora', // for Tailwind usage
});
