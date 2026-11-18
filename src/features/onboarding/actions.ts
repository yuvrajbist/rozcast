'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';

import { createClient } from '@/lib/supabase/server';
import { parseRegionSelection } from '@/lib/region/region-preference';
import {
  DAILY_CATALOGUE_TOPICS,
  FREE_CATALOGUE_DURATION,
  FREE_CATALOGUE_LANGUAGES,
} from '@/constants/catalogue';

const onboardingSchema = z.object({
  language: z.enum(FREE_CATALOGUE_LANGUAGES),
  duration: z.literal(FREE_CATALOGUE_DURATION),
  topics: z.array(z.enum(DAILY_CATALOGUE_TOPICS)).min(1),
});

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

  const preferences = onboardingSchema.parse({
    language: formData.get('language'),
    duration: formData.get('duration'),
    topics: formData.getAll('topics'),
  });

  const region = parseRegionSelection(formData.get('region'));
  const { error: regionError } = await supabase.auth.updateUser({
    data: { preferred_region: region, region_confirmed: true },
  });
  if (regionError) throw new Error('Unable to save your region. Please try again.');

  const { error } = await supabase
    .from('profiles')
    .update({
      preferred_language: preferences.language,
      preferred_duration: preferences.duration,
      preferred_topics: preferences.topics,
      onboarding_completed: true,
    })
    .eq('id', user.id);

  if (error) {
    console.error(error);

    throw new Error(error.message);
  }

  redirect('/dashboard');
}
