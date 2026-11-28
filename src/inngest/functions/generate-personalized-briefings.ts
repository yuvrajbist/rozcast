import { cron } from 'inngest';

import { DAILY_CATALOGUE_CRON } from '@/constants/catalogue';
import { inngest } from '@/inngest/client';
import { createPaidEditionEvent, getPaidEdition, preparePaidEdition } from '@/lib/briefings/paid-edition';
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
          const edition = getPaidEdition('personalized', profile, date, null);
          if (!edition) continue;
          const { event } = await preparePaidEdition(edition);
          if (event) events.push(event);
        }

        return { events, profiles, nextCursor: profiles.length === BATCH_SIZE ? profiles.at(-1)?.id : undefined };
      });

      if (result.events.length) {
        await step.sendEvent(`generate-paid-briefings-${batch}`,
          result.events.map(createPaidEditionEvent));
      }
      generationCount += result.events.length;
      const regionalEvents = await step.run(`prepare-regional-briefings-${batch}`, async () => {
        const events = [];
        for (const profile of result.profiles ?? []) {
          const { data, error } = await adminClient.auth.admin.getUserById(profile.id);
          if (error?.status === 404) continue;
          if (error) throw error;
          const region = getSavedRegion(data.user?.user_metadata ?? {});
          const edition = getPaidEdition('regional', profile, date, region);
          if (!edition) continue;
          const { event } = await preparePaidEdition(edition);
          if (event) events.push(event);
        }
        return events;
      });

      if (regionalEvents.length) {
        await step.sendEvent(`generate-regional-briefings-${batch}`,
          regionalEvents.map(createPaidEditionEvent));
      }
      generationCount += regionalEvents.length;
      if (!result.nextCursor) return { generationCount };
      cursor = result.nextCursor;
    }
  }
);
