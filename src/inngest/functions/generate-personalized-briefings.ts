import { cron } from 'inngest';

import {
  DAILY_CATALOGUE_CRON,
  FREE_CATALOGUE_DURATION,
  getPersonalizedDuration,
  isFreeCatalogueLanguage,
  normalizeCatalogueTopics,
} from '@/constants/catalogue';
import { getIndiaRegionName, REGIONAL_NEWS_TOPIC } from '@/constants/regions';
import { inngest } from '@/inngest/client';
import { generateBriefingEvent } from '@/inngest/events';
import { buildBriefingCacheIdentity, buildRegionalBriefingCacheKey } from '@/lib/briefings/cache-key';
import { ensureBriefing } from '@/lib/briefings/ensure-briefing';
import { getSavedRegion } from '@/lib/region/region-preference';
import { adminClient } from '@/lib/supabase/admin';

const BATCH_SIZE = 50;

export const generatePersonalizedBriefings = inngest.createFunction(
  {
    id: 'generate-personalized-briefings',
    triggers: [cron(DAILY_CATALOGUE_CRON)],
    retries: 3,
  },
  async ({ event, step }) => {
    const date = new Date(event.ts);
    let cursor: string | undefined;
    let generationCount = 0;

    for (let batch = 0; ; batch++) {
      const result = await step.run(`prepare-paid-briefings-${batch}`, async () => {
        const query = adminClient.from('profiles')
          .select('id, preferred_topics, preferred_language, preferred_duration')
          .eq('plan', 'paid').eq('onboarding_completed', true)
          .order('id').limit(BATCH_SIZE);
        const { data: profiles, error } = await (cursor ? query.gt('id', cursor) : query);
        if (error) throw error;

        const events = [];
        for (const profile of profiles) {
          const topics = normalizeCatalogueTopics(profile.preferred_topics);
          if (!topics.length) continue;
          const identity = buildBriefingCacheIdentity({
            topics,
            date,
            language: isFreeCatalogueLanguage(profile.preferred_language)
              ? profile.preferred_language : 'English',
            duration: getPersonalizedDuration(profile.preferred_duration),
          });
          const { briefing, shouldGenerate } = await ensureBriefing({
            identity: { ...identity, cacheKey: `personalized:v1:${identity.briefingDate}:${profile.id}` },
            title: 'Your Daily Briefing',
            userId: profile.id,
          });
          if (shouldGenerate && briefing.cache_key) {
            events.push({
              briefingId: briefing.id,
              cacheKey: briefing.cache_key,
              topics: briefing.topics,
              language: briefing.language,
              duration: getPersonalizedDuration(`${briefing.duration / 60} min`),
              durationSeconds: briefing.duration,
            });
          }
        }

        return { events, profiles, nextCursor: profiles.length === BATCH_SIZE ? profiles.at(-1)?.id : undefined };
      });

      if (result.events.length) {
        await step.sendEvent(`generate-paid-briefings-${batch}`,
          result.events.map((edition) => generateBriefingEvent.create(edition)));
      }
      generationCount += result.events.length;
      const regionalEvents = await step.run(`prepare-regional-briefings-${batch}`, async () => {
        const events = [];
        for (const profile of result.profiles ?? []) {
          const { data, error } = await adminClient.auth.admin.getUserById(profile.id);
          if (error?.status === 404) continue;
          if (error) throw error;
          const region = getSavedRegion(data.user?.user_metadata ?? {});
          const regionName = getIndiaRegionName(region);
          if (!region || !regionName) continue;

          const language = isFreeCatalogueLanguage(profile.preferred_language)
            ? profile.preferred_language : 'English';
          const identity = buildBriefingCacheIdentity({
            topics: [REGIONAL_NEWS_TOPIC],
            date,
            language,
            duration: FREE_CATALOGUE_DURATION,
          });
          const { briefing, shouldGenerate } = await ensureBriefing({
            identity: { ...identity, cacheKey: buildRegionalBriefingCacheKey(date, profile.id, region, language) },
            title: `${regionName} Regional News`,
            userId: profile.id,
          });
          if (shouldGenerate && briefing.cache_key) {
            events.push({
              briefingId: briefing.id,
              cacheKey: briefing.cache_key,
              topics: briefing.topics,
              language: briefing.language,
              duration: FREE_CATALOGUE_DURATION,
              durationSeconds: briefing.duration,
              region,
            });
          }
        }
        return events;
      });

      if (regionalEvents.length) {
        await step.sendEvent(`generate-regional-briefings-${batch}`,
          regionalEvents.map((edition) => generateBriefingEvent.create(edition)));
      }
      generationCount += regionalEvents.length;
      if (!result.nextCursor) return { generationCount };
      cursor = result.nextCursor;
    }
  }
);
