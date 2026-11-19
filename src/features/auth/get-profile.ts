import { redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';
import { signupSchema } from './signup-schema';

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
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (profile) return profile;

  // Older accounts can predate the signup trigger. Repair only the verified
  // session user's missing row, preserving any existing preferences or plan.
  const { adminClient } = await import('@/lib/supabase/admin');
  const { full_name: fullName, gender } = user.user_metadata;
  const signupGender = signupSchema.shape.gender.safeParse(gender);
  const { error: createError } = await adminClient.from('profiles').upsert(
    {
      id: user.id,
      full_name: typeof fullName === 'string' ? fullName : null,
      gender: signupGender.data || null,
    },
    { onConflict: 'id', ignoreDuplicates: true }
  );
  if (createError) {
    console.error('Profile initialization failed', {
      code: createError.code,
      message: createError.message,
      hint: createError.hint,
    });
    throw new Error('Unable to initialize your profile. Please try again.');
  }

  // Read through RLS again rather than bypassing user access with the admin client.
  const { data: repairedProfile, error: readError } = await supabase
    .from('profiles').select('*').eq('id', user.id).single();
  if (readError || !repairedProfile) {
    throw new Error('Unable to load your profile. Please try again.');
  }
  return repairedProfile;
}
