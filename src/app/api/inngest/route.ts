import { serve } from 'inngest/next';

import { inngest } from '@/inngest/client';

import { generateBriefing } from '@/inngest/functions/generate-briefing';
import { generateDailyCatalogue } from '@/inngest/functions/generate-daily-catalogue';
import { generatePersonalizedBriefings } from '@/inngest/functions/generate-personalized-briefings';

export const { GET, POST, PUT } =
  serve({
    client: inngest,

    functions: [
      generateDailyCatalogue,
      generatePersonalizedBriefings,
      generateBriefing,
    ],
  });
