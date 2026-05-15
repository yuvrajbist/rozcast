import { BottomNavbar } from '@/components/navigation/bottom-navbar';
import { MiniPlayer } from '@/components/player/mini-player';
import { AudioProvider } from '@/components/player/audio-provider';

type AppShellProps = {
  children: React.ReactNode;
};

export function AppShell({
  children,
}: AppShellProps) {
  return (
    <AudioProvider>
      <div className="relative min-h-screen bg-background pb-40">
        {children}

        <MiniPlayer />

        <BottomNavbar />
      </div>
    </AudioProvider>
  );
}