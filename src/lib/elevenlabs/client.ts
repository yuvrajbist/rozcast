import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js';

import { serverEnv } from '@/lib/env/server';

export const elevenlabs =
  new ElevenLabsClient({
    apiKey:
      serverEnv.ELEVENLABS_API_KEY,
  });
