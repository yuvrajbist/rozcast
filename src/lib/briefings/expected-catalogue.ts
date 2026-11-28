import { DAILY_CATALOGUE_TOPICS, SCHEDULED_CATALOGUE_LANGUAGE, FREE_CATALOGUE_DURATION } from '@/constants/catalogue';
import { buildBriefingCacheIdentity } from '@/lib/briefings/cache-key';

export function getExpectedCatalogue(date = new Date()) {
  return DAILY_CATALOGUE_TOPICS.map((topic) => ({
    topic,
    language: SCHEDULED_CATALOGUE_LANGUAGE,
    identity: buildBriefingCacheIdentity({
      topics: [topic],
      language: SCHEDULED_CATALOGUE_LANGUAGE,
      duration: FREE_CATALOGUE_DURATION,
      date,
    }),
  }));
}
