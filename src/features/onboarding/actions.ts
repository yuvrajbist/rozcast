'use server';

import { redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';

export async function completeOnboarding(
  formData: FormData
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const preferredLanguage =
    formData.get('language') as string;

  const preferredDuration =
    formData.get('duration') as string;

  const preferredTopics = formData
    .getAll('topics')
    .map((topic) => String(topic));

  const { error } = await supabase
    .from('profiles')
    .update({
      preferred_language: preferredLanguage,
      preferred_duration: preferredDuration,
      preferred_topics: preferredTopics,
      onboarding_completed: true,
    })
    .eq('id', user.id);

  if (error) {
    console.error(error);

    throw new Error(error.message);
  }

  redirect('/dashboard');
}