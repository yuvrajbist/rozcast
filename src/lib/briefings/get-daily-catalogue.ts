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

  return topics.map((topic) => {
    const briefing = data.find(
      (item) => item.topics.length === 1 && item.topics[0] === topic
    );

    return {
      topic,
      briefing: briefing ?? null,
      isFallback: briefing?.briefing_date === previousDate,
    };
  });
}
