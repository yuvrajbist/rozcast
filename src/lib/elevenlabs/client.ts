import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js';

import { env } from '@/lib/env';

export const elevenlabs =
  new ElevenLabsClient({
    apiKey:
      env.ELEVENLABS_API_KEY,
  });