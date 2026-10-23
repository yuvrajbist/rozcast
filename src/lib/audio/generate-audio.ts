import { elevenlabs } from '@/lib/elevenlabs/client';

import { parseDialogue } from '@/lib/audio/parse-dialogue';

export async function generateAudio(
  script: string
) {
  const inputs =
    parseDialogue(script);

  const audio =
    await elevenlabs.textToDialogue.convert(
      {
        inputs,
        modelId: 'eleven_v3',
      }
    );

  return audio;
}