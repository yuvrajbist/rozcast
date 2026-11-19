import {
  FREE_CATALOGUE_DURATION_SECONDS,
  type CatalogueTopic,
  type FreeCatalogueLanguage,
} from '@/constants/catalogue';
import { getIndiaDateKey } from '@/lib/briefings/cache-key';
import { createClient } from '@/lib/supabase/server';

export const PREVIOUS_EDITION_LIMIT = 14;

export async function getPreviousEditions(
  topic: CatalogueTopic,
  language: FreeCatalogueLanguage,
) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('briefings')
    .select('id, title, briefing_date, duration')
    .eq('scope', 'shared')
    .eq('status', 'ready')
    .eq('language', language)
    .eq('duration', FREE_CATALOGUE_DURATION_SECONDS)
    .contains('topics', [topic])
    .containedBy('topics', [topic])
    .not('audio_url', 'is', null)
    .neq('audio_url', '')
    .lt('briefing_date', getIndiaDateKey())
    .order('briefing_date', { ascending: false })
    .order('id')
    .limit(PREVIOUS_EDITION_LIMIT);

  if (error) throw error;

  return data;
}
