'use server';

import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth/require-admin';
import { adminClient } from '@/lib/supabase/admin';
import { inngest } from '@/inngest/client';
import { generateBriefingEvent } from '@/inngest/events';
import { DAILY_CATALOGUE_TOPICS, FREE_CATALOGUE_DURATION, FREE_CATALOGUE_DURATION_SECONDS, isFreeCatalogueLanguage } from '@/constants/catalogue';
import { getIndiaDateKey } from '@/lib/briefings/cache-key';

export async function retryEdition(formData: FormData) {
  await requireAdmin();
  const id = formData.get('id');
  if (typeof id !== 'string' || !/^[0-9a-f-]{36}$/i.test(id)) throw new Error('Invalid edition.');
  const { data: edition, error } = await adminClient.from('briefings').select('*')
    .eq('id', id).eq('scope', 'shared').eq('status', 'failed')
    .eq('briefing_date', getIndiaDateKey()).single();
  if (error || !edition?.cache_key || !isFreeCatalogueLanguage(edition.language) ||
      edition.duration !== FREE_CATALOGUE_DURATION_SECONDS || edition.topics.length !== 1 ||
      !DAILY_CATALOGUE_TOPICS.some((topic) => topic === edition.topics[0])) {
    throw new Error('Only a failed edition from today can be retried.');
  }
  // Compare-and-set prevents concurrent clicks from dispatching separate retries.
  const { data: claimed, error: claimError } = await adminClient.from('briefings')
    .update({ status: 'queued', error_message: null })
    .eq('id', id).eq('status', 'failed').eq('updated_at', edition.updated_at)
    .select('id').maybeSingle();
  if (claimError) throw claimError;
  if (!claimed) return;
  try {
    await inngest.send({ ...generateBriefingEvent.create({
      briefingId: edition.id, cacheKey: edition.cache_key, topics: edition.topics,
      language: edition.language, duration: FREE_CATALOGUE_DURATION,
      durationSeconds: FREE_CATALOGUE_DURATION_SECONDS,
    }), id: `retry:${edition.id}:${edition.updated_at}` });
  } catch {
    await adminClient.from('briefings').update({ status: 'failed', error_message: 'Retry dispatch failed. Please try again.' })
      .eq('id', id).eq('status', 'queued');
    throw new Error(process.env.INNGEST_DEV === '1' || process.env.INNGEST_DEV === 'true'
      ? 'Cannot reach the local generation runner. Start pnpm inngest:dev in a separate terminal, then retry.'
      : 'Could not dispatch retry. Check the Inngest connection and event key, then try again.');
  }
  revalidatePath('/admin/catalogue');
  revalidatePath('/dashboard');
}
