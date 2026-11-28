import { adminClient } from '@/lib/supabase/admin';
import { BriefingCacheIdentity } from '@/lib/briefings/cache-key';

type EnsureBriefingInput = {
  identity: BriefingCacheIdentity;
  title: string;
  userId?: string;
};

export async function ensureBriefing({
  identity,
  title,
  userId,
}: EnsureBriefingInput) {
  const { data: insertedBriefing, error: insertError } = await adminClient
    .from('briefings')
    .upsert(
      {
        user_id: userId ?? null,
        cache_key: identity.cacheKey,
        briefing_date: identity.briefingDate,
        scope: userId ? 'personalized' : 'shared',
        status: 'queued',
        title,
        duration: identity.durationSeconds,
        language: identity.language,
        topics: identity.topics,
      },
      {
        onConflict: 'cache_key',
        ignoreDuplicates: true,
      }
    )
    .select('id, status, cache_key, topics, duration, language, updated_at, audio_url')
    .maybeSingle();

  if (insertError) {
    throw insertError;
  }

  if (insertedBriefing) {
    return {
      briefing: insertedBriefing,
      shouldGenerate: true,
    };
  }

  const { data: existingBriefing, error: existingError } = await adminClient
    .from('briefings')
    .select('id, status, cache_key, topics, duration, language, updated_at, audio_url')
    .eq('cache_key', identity.cacheKey)
    .single();

  if (existingError) {
    throw existingError;
  }

  const missingPaidAudio = userId && existingBriefing.status === 'ready' && !existingBriefing.audio_url;
  if (existingBriefing.status !== 'failed' && !missingPaidAudio) {
    return {
      briefing: existingBriefing,
      shouldGenerate: existingBriefing.status === 'queued',
    };
  }

  const { data: retryBriefing, error: retryError } = await adminClient
    .from('briefings')
    .update({
      status: 'queued',
      error_message: null,
    })
    .eq('id', existingBriefing.id)
    .eq('status', existingBriefing.status)
    .eq('updated_at', existingBriefing.updated_at)
    .select('id, status, cache_key, topics, duration, language, updated_at, audio_url')
    .maybeSingle();

  if (retryError) {
    throw retryError;
  }

  return {
    briefing: retryBriefing ?? existingBriefing,
    shouldGenerate: Boolean(retryBriefing),
  };
}
