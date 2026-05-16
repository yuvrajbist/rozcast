import { inngest } from '@/inngest/client';

export const generateBriefing =
  inngest.createFunction(
    {
      id: 'generate-briefing',

      triggers: [
        {
          event: 'briefing/generate',
        },
      ],
    },

    async ({ event, step }) => {
      const { topics } = event.data;

      const articles =
        await step.run(
          'fetch-news',
          async () => {
            return [
              {
                title:
                  'Apple launches new AI tools',
              },
              {
                title:
                  'Indian markets rally',
              },
            ];
          }
        );

      const summarizedArticles =
        await step.run(
          'summarize-articles',
          async () => {
            return articles.map(
              (article) => ({
                ...article,

                summary:
                  'AI generated summary',
              })
            );
          }
        );

      const script =
        await step.run(
          'generate-script',
          async () => {
            return `
Good morning.

Here are today's updates.

Apple launched new AI tools...

Indian markets rallied...
`;
          }
        );

      return {
        success: true,

        topics,

        articles:
          summarizedArticles,

        script,
      };
    }
  );