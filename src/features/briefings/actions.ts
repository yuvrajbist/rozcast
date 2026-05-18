'use server';

import { inngest } from '@/inngest/client';

import { getProfile } from '@/features/auth/get-profile';

export async function generateBriefing(
  _formData: FormData
): Promise<void> {
  const profile =
    await getProfile();

  await inngest.send({
    name:
      'briefing/generate',

    data: {
      userId: profile.id,

      topics:
        profile.preferred_topics,

      language:
        profile.preferred_language,

      duration:
        profile.preferred_duration,
    },
  });
}