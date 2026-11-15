import { serve } from 'inngest/next';

import { inngest } from '@/inngest/client';

import { generateBriefing } from '@/inngest/functions/generate-briefing';
import { generateDailyCatalogue } from '@/inngest/functions/generate-daily-catalogue';

export const { GET, POST, PUT } =
  serve({
    client: inngest,

    functions: [
      generateDailyCatalogue,
      generateBriefing,
    ],
  });
