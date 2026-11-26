'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { DAILY_CATALOGUE_TOPICS, FREE_CATALOGUE_LANGUAGES } from '@/constants/catalogue';
import { createClient } from '@/lib/supabase/server';
import { signupSchema } from './signup-schema';

const accountDetailsSchema = z.object({
  fullName: signupSchema.shape.fullName,
  gender: signupSchema.shape.gender,
  language: z.enum(FREE_CATALOGUE_LANGUAGES, { error: 'Choose a supported language.' }),
  topics: z.array(z.enum(DAILY_CATALOGUE_TOPICS, { error: 'Choose supported topics.' }))
    .min(1, 'Choose at least one topic.')
    .max(DAILY_CATALOGUE_TOPICS.length, 'Choose each topic once.'),
});

export async function updateAccountDetails(
  _previousState: string | null,
  formData: FormData,
) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) redirect('/login');

  const result = accountDetailsSchema.safeParse({
    fullName: formData.get('fullName'),
    gender: formData.get('gender'),
    language: formData.get('language'),
    topics: formData.getAll('topics'),
  });

  if (!result.success) {
    return result.error.issues[0].message;
  }

  const { fullName, gender, language, topics } = result.data;
  const { error } = await supabase
    .from('profiles')
    .update({
      full_name: fullName || null,
      gender: gender || null,
      preferred_language: language,
      preferred_topics: [...new Set(topics)],
    })
    .eq('id', user.id)
    .select('id')
    .single();

  if (error) {
    return 'Unable to save your account details. Please try again.';
  }

  revalidatePath('/account');
  revalidatePath('/dashboard');
  revalidatePath('/for-you');
  redirect('/account?saved=details');
}
