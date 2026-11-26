import {
  FREE_CATALOGUE_DURATION_SECONDS,
  type CatalogueTopic,
  type FreeCatalogueLanguage,
} from '@/constants/catalogue';
import { getIndiaDateKey } from '@/lib/briefings/cache-key';
import { createClient } from '@/lib/supabase/server';

export const PREVIOUS_EDITION_LIMIT = 14;

const TRANSCRIPT_PREVIEW_LENGTH = 360;
const transcriptSegmenter = new Intl.Segmenter();

export async function getPreviousEditions(
  topic: CatalogueTopic,
  language: FreeCatalogueLanguage,
) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('briefings')
    .select('id, title, briefing_date, duration, script')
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

  return data.map(({ script, ...edition }) => ({
    ...edition,
    transcriptPreview: getTranscriptPreview(script),
  }));
}

function getTranscriptPreview(script: string | null) {
  const text = script?.replace(/^\s*(?:ALEX|MAYA):[ \t]*/gm, '')
    .replace(/\s+/g, ' ').trim();
  if (!text) return null;

  let length = 0;
  for (const { index } of transcriptSegmenter.segment(text)) {
    if (length === TRANSCRIPT_PREVIEW_LENGTH) {
      return `${text.slice(0, index).trimEnd()}...`;
    }
    length++;
  }

  return text;
}
