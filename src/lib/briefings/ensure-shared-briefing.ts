import { adminClient } from '@/lib/supabase/admin';
import { BriefingCacheIdentity } from '@/lib/briefings/cache-key';

type EnsureSharedBriefingInput = {
  identity: BriefingCacheIdentity;
  title: string;
};

export async function ensureSharedBriefing({
  identity,
  title,
}: EnsureSharedBriefingInput) {
  const { data: insertedBriefing, error: insertError } = await adminClient
    .from('briefings')
    .upsert(
      {
        user_id: null,
        cache_key: identity.cacheKey,
        briefing_date: identity.briefingDate,
        scope: 'shared',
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
    .select('id, status')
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
    .select('id, status')
    .eq('cache_key', identity.cacheKey)
    .single();

  if (existingError) {
    throw existingError;
  }

  if (existingBriefing.status !== 'failed') {
    return {
      briefing: existingBriefing,
      shouldGenerate: false,
    };
  }

  const { data: retryBriefing, error: retryError } = await adminClient
    .from('briefings')
    .update({
      status: 'queued',
      error_message: null,
    })
    .eq('id', existingBriefing.id)
    .eq('status', 'failed')
    .select('id, status')
    .maybeSingle();

  if (retryError) {
    throw retryError;
  }

  return {
    briefing: retryBriefing ?? existingBriefing,
    shouldGenerate: Boolean(retryBriefing),
  };
}
