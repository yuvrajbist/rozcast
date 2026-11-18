'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { navigationItems } from '@/constants/navigation';

export function BottomNavbar() {
  const pathname = usePathname();

  return (
    <nav aria-label="Main navigation" className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/5 bg-background/80 backdrop-blur-2xl lg:static lg:border-0 lg:bg-transparent lg:backdrop-blur-none">
      <div className="mx-auto flex h-20 max-w-2xl items-center justify-around px-6 lg:h-auto lg:gap-6 lg:px-0">
        {navigationItems.map((item) => {
          const isActive =
            pathname === item.href;

          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? 'page' : undefined}
              className="flex flex-col items-center gap-1 lg:flex-row lg:gap-2"
            >
              <Icon
                className={[
                  'h-5 w-5 transition-colors',
                  isActive
                    ? 'text-primary'
                    : 'text-muted-foreground',
                ].join(' ')}
              />

              <span
                className={[
                  'text-xs transition-colors',
                  isActive
                    ? 'text-primary'
                    : 'text-muted-foreground',
                ].join(' ')}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
