import { ROZCAST_VOICES } from '@/constants/voices';

type DialogueInput = {
  text: string;

  voiceId: string;
};

export function parseDialogue(
  script: string
): DialogueInput[] {
  const lines =
    script.split('\n');

  const dialogue: DialogueInput[] =
    [];

  let currentSpeaker:
    | 'alex'
    | 'maya'
    | null = null;

  for (const rawLine of lines) {
    const line =
      rawLine.trim();

    if (!line) continue;

    if (
      line.startsWith(
        'ALEX:'
      )
    ) {
      currentSpeaker =
        'alex';

      const text =
        line.replace(
          'ALEX:',
          ''
        );

      if (text.trim()) {
        dialogue.push({
          text:
            text.trim(),

          voiceId:
            ROZCAST_VOICES
              .alex.voiceId,
        });
      }

      continue;
    }

    if (
      line.startsWith(
        'MAYA:'
      )
    ) {
      currentSpeaker =
        'maya';

      const text =
        line.replace(
          'MAYA:',
          ''
        );

      if (text.trim()) {
        dialogue.push({
          text:
            text.trim(),

          voiceId:
            ROZCAST_VOICES
              .maya.voiceId,
        });
      }

      continue;
    }

    if (currentSpeaker) {
      if (/^[A-Z][A-Z _-]*:/.test(line) || line.startsWith('```')) {
        throw new Error('Script contains unsupported dialogue formatting.');
      }
      dialogue.push({
        text: line,

        voiceId:
          currentSpeaker ===
          'alex'
            ? ROZCAST_VOICES
                .alex.voiceId
            : ROZCAST_VOICES
                .maya.voiceId,
      });
    } else {
      throw new Error('Script must start with ALEX: or MAYA:.');
    }
  }

  if (!dialogue.some((input) => input.voiceId === ROZCAST_VOICES.alex.voiceId) ||
      !dialogue.some((input) => input.voiceId === ROZCAST_VOICES.maya.voiceId)) {
    throw new Error('Script must contain spoken dialogue from both hosts.');
  }

  return dialogue;
}
