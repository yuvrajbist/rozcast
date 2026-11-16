import { BottomNavbar } from '@/components/navigation/bottom-navbar';
import { MiniPlayer } from '@/components/player/mini-player';
import { AudioProvider } from '@/components/player/audio-provider';
import { LogoutButton } from '@/components/auth/logout-button';

type AppShellProps = {
  children: React.ReactNode;
};

export function AppShell({
  children,
}: AppShellProps) {
  return (
    <AudioProvider>
      <div className="relative min-h-screen bg-background pb-40">
        <header className="mx-auto flex max-w-md justify-end px-4 pt-4">
          <LogoutButton />
        </header>
        {children}

        <MiniPlayer />

        <BottomNavbar />
      </div>
    </AudioProvider>
  );
}
