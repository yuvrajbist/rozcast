import { openai } from '@/lib/openai/client';

import { buildBriefingPrompt } from '@/lib/ai/build-briefing-prompt';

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

  return (
    response.choices[0]
      ?.message?.content ??
    'Unable to generate script.'
  );
}