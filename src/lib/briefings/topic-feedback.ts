import { normalizeCatalogueTopics } from '@/constants/catalogue';
import { adminClient } from '@/lib/supabase/admin';
import type { Briefing } from '@/types/database';

export const DAILY_TOPIC_FEEDBACK_SOURCE = 'daily_briefing_topic';
export type TopicFeedback = 'interested' | 'not_interested';

export function isPersonalizedDailyBriefing(
  briefing: Pick<Briefing, 'scope' | 'cache_key' | 'user_id'>,
): boolean {
  return briefing.scope === 'personalized' &&
    Boolean(briefing.user_id && briefing.cache_key?.startsWith('personalized:'));
}

export async function getTopicFeedback(
  userId: string,
  topics: readonly string[],
): Promise<Map<string, TopicFeedback | null>> {
  const entries = await Promise.all(normalizeCatalogueTopics(topics).map(async (topic) => {
    const { data, error } = await adminClient.from('curation_events')
      .select('action')
      .eq('user_id', userId)
      .eq('source', DAILY_TOPIC_FEEDBACK_SOURCE)
      .eq('topic', topic)
      .in('action', ['interested', 'not_interested'])
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    const action = data?.action;
    return [topic, action === 'interested' || action === 'not_interested' ? action : null] as const;
  }));

  return new Map(entries);
}
