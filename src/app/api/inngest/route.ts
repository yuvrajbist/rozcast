import { serve } from 'inngest/next';

import { inngest } from '@/inngest/client';

import { generateBriefing } from '@/inngest/functions/generate-briefing';

export const { GET, POST, PUT } =
  serve({
    client: inngest,

    functions: [
      generateBriefing,
    ],
  });