'use server';

import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth/require-admin';
import { adminClient } from '@/lib/supabase/admin';
import { getExpectedCatalogue } from '@/lib/briefings/expected-catalogue';
import { FREE_CATALOGUE_DURATION } from '@/constants/catalogue';
import { inngest } from '@/inngest/client';
import { generateBriefingEvent } from '@/inngest/events';

export async function generateMissingEdition(formData: FormData) {
  await requireAdmin();
  const key = formData.get('cacheKey');
  const expected = getExpectedCatalogue().find(({ identity }) => identity.cacheKey === key);
  if (!expected) throw new Error('Select a valid edition from today. Refresh the page and try again.');
  const { identity, topic, language } = expected;
  // Only the request that inserts the missing row may dispatch it.
  const { data: edition, error } = await adminClient.from('briefings').upsert({
    cache_key: identity.cacheKey, briefing_date: identity.briefingDate,
    user_id: null, scope: 'shared', status: 'queued', title: `${topic} Daily Briefing`,
    duration: identity.durationSeconds, language, topics: identity.topics,
  }, { onConflict: 'cache_key', ignoreDuplicates: true }).select('id').maybeSingle();
  if (error) throw new Error('Could not queue the edition. Please try again.');
  if (!edition) {
    revalidatePath('/admin/catalogue');
    return;
  }
  try {
    await inngest.send({ ...generateBriefingEvent.create({
      briefingId: edition.id, cacheKey: identity.cacheKey, topics: identity.topics,
      language, duration: FREE_CATALOGUE_DURATION, durationSeconds: identity.durationSeconds,
    }), id: `create:${edition.id}` });
  } catch {
    const { error: recoveryError } = await adminClient.from('briefings')
      .update({ status: 'failed', error_message: 'Initial dispatch failed. Retry this edition.' })
      .eq('id', edition.id).eq('status', 'queued');
    if (recoveryError) console.error('Catalogue dispatch recovery failed', { code: recoveryError.code });
    revalidatePath('/admin/catalogue');
    throw new Error(process.env.INNGEST_DEV === '1' || process.env.INNGEST_DEV === 'true'
      ? 'Cannot reach the local generation runner. Start pnpm inngest:dev in a separate terminal, then retry.'
      : 'Could not dispatch generation. Check the Inngest connection and event key, then try again.');
  }
  revalidatePath('/admin/catalogue');
  revalidatePath('/dashboard');
}
