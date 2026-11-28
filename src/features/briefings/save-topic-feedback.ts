'use server';

import { z } from 'zod';
import { normalizeCatalogueTopics } from '@/constants/catalogue';
import { getProfile } from '@/features/auth/get-profile';
import { DAILY_TOPIC_FEEDBACK_SOURCE, isPersonalizedDailyBriefing, type TopicFeedback } from '@/lib/briefings/topic-feedback';
import { adminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';

const feedbackSchema = z.object({
  briefingId: z.uuid(),
  topic: z.string(),
  action: z.enum(['interested', 'not_interested']),
});

export async function saveTopicFeedback(
  briefingId: string,
  topic: string,
  previous: { choice: TopicFeedback | null; message: string },
  formData: FormData,
) {
  const input = feedbackSchema.safeParse({ briefingId, topic, action: formData.get('choice') });
  if (!input.success) return { ...previous, message: 'Invalid feedback.' };

  const profile = await getProfile();
  if (profile.plan !== 'paid') return { ...previous, message: 'A paid plan is required.' };

  const supabase = await createClient();
  const { data: briefing, error } = await supabase.from('briefings')
    .select('topics, scope, cache_key, user_id')
    .eq('id', input.data.briefingId)
    .eq('user_id', profile.id)
    .eq('status', 'ready')
    .maybeSingle();

  if (error) return { ...previous, message: 'Could not verify this briefing. Try again.' };
  if (!briefing || !isPersonalizedDailyBriefing(briefing) ||
      !normalizeCatalogueTopics(briefing.topics).some((item) => item === input.data.topic)) {
    return { ...previous, message: 'This topic is unavailable for feedback.' };
  }

  const { error: saveError } = await adminClient.from('curation_events').insert({
    user_id: profile.id,
    topic: input.data.topic,
    action: input.data.action,
    source: DAILY_TOPIC_FEEDBACK_SOURCE,
    metadata: { briefing_id: input.data.briefingId },
  });

  return saveError
    ? { ...previous, message: 'Could not save feedback. Try again.' }
    : { choice: input.data.action, message: 'Saved for future editions.' };
}
