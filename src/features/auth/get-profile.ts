import { redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';

export async function getProfile() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (error || !profile) {
    throw new Error(
      error?.message ?? 'Profile not found for authenticated user.'
    );
  }

  return profile;
}
