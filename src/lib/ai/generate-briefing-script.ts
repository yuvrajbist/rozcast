import { openai } from '@/lib/openai/client';

import { buildBriefingPrompt } from '@/lib/ai/build-briefing-prompt';
import { parseDialogue } from '@/lib/audio/parse-dialogue';

type GenerateScriptInput = {
  language: string;

  duration: string;

  topics: string[];

  articles: {
    title: string;

    summary?: string;
  }[];
};

export async function generateBriefingScript({
  language,
  duration,
  topics,
  articles,
}: GenerateScriptInput) {
  const prompt =
    buildBriefingPrompt({
      language,
      duration,
      topics,
      articles,
    });

  const response =
    await openai.chat.completions.create(
      {
        model: 'gpt-4.1-mini',

        temperature: 0.7,

        messages: [
          {
            role: 'system',

            content:
              'You are an expert podcast writer.',
          },

          {
            role: 'user',

            content: prompt,
          },
        ],
      }
    );

  const choice = response.choices[0];
  const script = choice?.message?.content?.trim();
  if (choice?.finish_reason !== 'stop' || !script) {
    throw new Error('Script generation returned an empty or incomplete response.');
  }
  parseDialogue(script);
  return script;
}
