import { BottomNavbar } from '@/components/navigation/bottom-navbar';
import { MiniPlayer } from '@/components/player/mini-player';

type AppShellProps = {
  children: React.ReactNode;
};

export function AppShell({
  children,
}: AppShellProps) {
  return (
    <div className="relative min-h-screen bg-background pb-40">
      {children}

      <MiniPlayer />

      <BottomNavbar />
    </div>
  );
}