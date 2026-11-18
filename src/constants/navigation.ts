import {
  Home,
  Radio,
  Sparkles,
  UserRound,
} from 'lucide-react';

export const navigationItems = [
  {
    label: 'Home',
    href: '/dashboard',
    icon: Home,
  },
  {
    label: 'Briefings',
    href: '/briefings',
    icon: Radio,
  },
  {
    label: 'For You',
    href: '/for-you',
    icon: Sparkles,
  },
  {
    label: 'Account',
    href: '/account',
    icon: UserRound,
  },
];
