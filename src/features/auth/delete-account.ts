'use server';

import { redirect } from 'next/navigation';

import { adminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';

export async function deleteAccount(_previous: string | null, formData: FormData): Promise<string | null> {
  if (formData.get('confirmation') !== 'DELETE') {
    return 'Type DELETE to confirm.';
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  try {
    const { error } = await adminClient.auth.admin.deleteUser(user.id, false);
    if (error) return 'Could not delete your account. Please try again.';
  } catch {
    return 'Could not delete your account. Please try again.';
  }

  await supabase.auth.signOut({ scope: 'local' });
  redirect('/login?deleted=1');
}
