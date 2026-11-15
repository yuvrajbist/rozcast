import { cron } from 'inngest';

import {
  DAILY_CATALOGUE_CRON,
  DAILY_CATALOGUE_TOPICS,
  FREE_CATALOGUE_DURATION,
  FREE_CATALOGUE_LANGUAGES,
} from '@/constants/catalogue';
import { inngest } from '@/inngest/client';
import {
  GenerateBriefingEventData,
  generateBriefingEvent,
} from '@/inngest/events';
import { buildBriefingCacheIdentity } from '@/lib/briefings/cache-key';
import { ensureSharedBriefing } from '@/lib/briefings/ensure-shared-briefing';

export const generateDailyCatalogue = inngest.createFunction(
  {
    id: 'generate-daily-catalogue',
    triggers: [cron(DAILY_CATALOGUE_CRON)],
    retries: 3,
  },
  async ({ step }) => {
    const catalogueDate = await step.run('resolve-catalogue-date', () =>
      new Date().toISOString()
    );

    const events = await step.run('prepare-catalogue', async () => {
      const pendingEvents: GenerateBriefingEventData[] = [];

      for (const topic of DAILY_CATALOGUE_TOPICS) {
        for (const language of FREE_CATALOGUE_LANGUAGES) {
          const identity = buildBriefingCacheIdentity({
            topics: [topic],
            language,
            duration: FREE_CATALOGUE_DURATION,
            date: new Date(catalogueDate),
          });

          const { briefing, shouldGenerate } = await ensureSharedBriefing({
            identity,
            title: `${topic} Daily Briefing`,
          });

          if (shouldGenerate) {
            pendingEvents.push({
              briefingId: briefing.id,
              cacheKey: identity.cacheKey,
              topics: identity.topics,
              language: identity.language,
              duration: FREE_CATALOGUE_DURATION,
              durationSeconds: identity.durationSeconds,
            });
          }
        }
      }

      return pendingEvents;
    });

    if (events.length > 0) {
      await step.sendEvent(
        'fan-out-catalogue-generation',
        events.map((event) => generateBriefingEvent.create(event))
      );
    }

    return {
      catalogueSize:
        DAILY_CATALOGUE_TOPICS.length * FREE_CATALOGUE_LANGUAGES.length,
      generationCount: events.length,
    };
  }
);
