import { BottomNavbar } from '@/components/navigation/bottom-navbar';
import { MiniPlayer } from '@/components/player/mini-player';
import { AudioProvider } from '@/components/player/audio-provider';
import { LogoutButton } from '@/components/auth/logout-button';
import { BriefingNotifications } from '@/components/briefings/briefing-notifications';
import { ListeningTools } from '@/components/pwa/listening-tools';
import Link from 'next/link';

type AppShellProps = {
  children: React.ReactNode;
  isAdmin?: boolean;
  isPaid: boolean;
  userId: string;
};

export function AppShell({
  children,
  isAdmin = false,
  isPaid,
  userId,
}: AppShellProps) {
  return (
    <AudioProvider key={userId} userId={userId}>
      <div className="relative min-h-screen bg-background pb-40 has-[[data-player-page]]:pb-24 lg:pb-28 lg:has-[[data-player-page]]:pb-4">
        <header className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-end gap-4 px-4 py-4 sm:px-6 lg:flex-nowrap lg:px-8">
          <Link href="/dashboard" className="mr-auto font-heading text-2xl text-foreground">Roz<span className="text-primary italic">cast</span></Link>
          <BottomNavbar />
          {isAdmin && <Link href="/admin/catalogue" className="text-sm text-primary">Manage catalogue</Link>}
          <ListeningTools userId={userId} />
          {isPaid && <BriefingNotifications userId={userId} />}
          <LogoutButton />
        </header>
        {children}

        <MiniPlayer />
      </div>
    </AudioProvider>
  );
}
