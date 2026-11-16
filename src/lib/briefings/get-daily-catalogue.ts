import { createClient } from '@/lib/supabase/server';
import {
  getIndiaDateKey,
  getPreviousIndiaDateKey,
} from '@/lib/briefings/cache-key';

type GetDailyCatalogueInput = {
  topics: readonly string[];
  language: string;
  durationSeconds: number;
  date?: Date;
};

export async function getDailyCatalogue({
  topics,
  language,
  durationSeconds,
  date = new Date(),
}: GetDailyCatalogueInput) {
  const supabase = await createClient();
  const today = getIndiaDateKey(date);
  const previousDate = getPreviousIndiaDateKey(today);

  const { data, error } = await supabase
    .from('briefings')
    .select('*')
    .eq('scope', 'shared')
    .eq('status', 'ready')
    .eq('language', language)
    .eq('duration', durationSeconds)
    .in('briefing_date', [today, previousDate])
    .order('briefing_date', { ascending: false });

  if (error) {
    throw error;
  }

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) throw new Error('Sign in to view the catalogue.');
  // RLS hides unfinished editions. Read only availability fields on the server;
  // never expose scripts or generation errors through the public topic cards.
  const { adminClient } = await import('@/lib/supabase/admin');
  const { data: states, error: statesError } = await adminClient.from('briefings')
    .select('topics, status').eq('scope', 'shared').eq('briefing_date', today)
    .eq('language', language).eq('duration', durationSeconds);
  if (statesError) throw statesError;

  return topics.map((topic) => {
    const briefing = data.find(
      (item) => item.topics.length === 1 && item.topics[0] === topic
    );

    return {
      topic,
      briefing: briefing ?? null,
      isFallback: briefing?.briefing_date === previousDate,
      status: states.find((item) => item.topics.length === 1 && item.topics[0] === topic)?.status ?? null,
    };
  });
}
