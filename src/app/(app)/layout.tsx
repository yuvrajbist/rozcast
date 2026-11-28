import { redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';
import { AppShell } from '@/components/layout/app-shell';
import { getProfile } from '@/features/auth/get-profile';

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }
	
	const profile = await getProfile();

	if (!profile?.onboarding_completed) {
		redirect('/onboarding');
	}

  return <AppShell userId={user.id} isPaid={profile.plan === 'paid'} isAdmin={user.app_metadata?.role === 'admin'}>{children}</AppShell>;
}
