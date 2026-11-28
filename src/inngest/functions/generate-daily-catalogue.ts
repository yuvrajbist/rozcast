import { cron } from 'inngest';

import {
  DAILY_CATALOGUE_CRON,
  DAILY_CATALOGUE_TOPICS,
  FREE_CATALOGUE_DURATION,
} from '@/constants/catalogue';
import { inngest } from '@/inngest/client';
import {
  GenerateBriefingEventData,
  generateBriefingEvent,
} from '@/inngest/events';
import { getExpectedCatalogue } from '@/lib/briefings/expected-catalogue';
import { ensureBriefing } from '@/lib/briefings/ensure-briefing';

export const generateDailyCatalogue = inngest.createFunction(
  {
    id: 'generate-daily-catalogue',
    triggers: [cron(DAILY_CATALOGUE_CRON)],
    retries: 3,
  },
  async ({ event, step }) => {
    const catalogueDate = await step.run('resolve-catalogue-date', () =>
      new Date(event.ts).toISOString()
    );

    const events = await step.run('prepare-catalogue', async () => {
      const pendingEvents: GenerateBriefingEventData[] = [];

      for (const { topic, identity } of getExpectedCatalogue(new Date(catalogueDate))) {
        const { briefing, shouldGenerate } = await ensureBriefing({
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

      return pendingEvents;
    });

    if (events.length > 0) {
      await step.sendEvent(
        'fan-out-catalogue-generation',
        events.map((event) => generateBriefingEvent.create(event))
      );
    }

    return {
      catalogueSize: DAILY_CATALOGUE_TOPICS.length,
      generationCount: events.length,
    };
  }
);
