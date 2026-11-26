import { cron } from 'inngest';

import {
  DAILY_CATALOGUE_CRON,
  getPersonalizedDuration,
  isFreeCatalogueLanguage,
  normalizeCatalogueTopics,
} from '@/constants/catalogue';
import { inngest } from '@/inngest/client';
import { generateBriefingEvent } from '@/inngest/events';
import { buildBriefingCacheIdentity } from '@/lib/briefings/cache-key';
import { ensureBriefing } from '@/lib/briefings/ensure-briefing';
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

        return { events, nextCursor: profiles.length === BATCH_SIZE ? profiles.at(-1)?.id : undefined };
      });

      if (result.events.length) {
        await step.sendEvent(`generate-paid-briefings-${batch}`,
          result.events.map((edition) => generateBriefingEvent.create(edition)));
      }
      generationCount += result.events.length;
      if (!result.nextCursor) return { generationCount };
      cursor = result.nextCursor;
    }
  }
);
