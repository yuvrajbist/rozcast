import {
  Home,
  Library,
  Radio,
  Sparkles,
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
    label: 'Library',
    href: '/library',
    icon: Library,
  },
  {
    label: 'For You',
    href: '/for-you',
    icon: Sparkles,
  },
];