import { DAILY_CATALOGUE_TOPICS, FREE_CATALOGUE_LANGUAGES, FREE_CATALOGUE_DURATION } from '@/constants/catalogue';
import { buildBriefingCacheIdentity } from '@/lib/briefings/cache-key';

export function getExpectedCatalogue(date = new Date()) {
  return DAILY_CATALOGUE_TOPICS.flatMap((topic) =>
    FREE_CATALOGUE_LANGUAGES.map((language) => ({
      topic, language,
      identity: buildBriefingCacheIdentity({ topics: [topic], language,
        duration: FREE_CATALOGUE_DURATION, date }),
    }))
  );
}
