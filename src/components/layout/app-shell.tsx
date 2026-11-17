import { BottomNavbar } from '@/components/navigation/bottom-navbar';
import { MiniPlayer } from '@/components/player/mini-player';
import { AudioProvider } from '@/components/player/audio-provider';
import { LogoutButton } from '@/components/auth/logout-button';
import Link from 'next/link';

type AppShellProps = {
  children: React.ReactNode;
  isAdmin?: boolean;
};

export function AppShell({
  children,
  isAdmin = false,
}: AppShellProps) {
  return (
    <AudioProvider>
      <div className="relative min-h-screen bg-background pb-40">
        <header className="mx-auto flex max-w-md items-center justify-end gap-4 px-4 pt-4">
          {isAdmin && <Link href="/admin/catalogue" className="text-sm text-primary">Manage catalogue</Link>}
          <LogoutButton />
        </header>
        {children}

        <MiniPlayer />

        <BottomNavbar />
      </div>
    </AudioProvider>
  );
}
