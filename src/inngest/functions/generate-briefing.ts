import { inngest } from '@/inngest/client';

import { fetchNews } from '@/lib/news/fetch-news';

import { deduplicateArticles } from '@/lib/news/deduplicate-articles';

import { saveBriefing } from '@/lib/briefings/save-briefing';

type NewsArticle = {
  title: string;

  description?: string;

  url?: string;

  source?: string;

  publishedAt?: string;

  summary?: string;
};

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
      const {
        userId,
        topics,
        language,
      } = event.data;

      /**
       * STEP 1
       * Fetch news articles
       */
      const articles =
        await step.run(
          'fetch-news',
          async (): Promise<
            NewsArticle[]
          > => {
            const fetchedArticles =
              await fetchNews(
                topics
              );

            return deduplicateArticles(
              fetchedArticles
            );
          }
        );

      /**
       * STEP 2
       * Generate summaries
       */
      const summarizedArticles =
        await step.run(
          'summarize-articles',
          async (): Promise<
            NewsArticle[]
          > => {
            return articles.map(
              (article) => ({
                ...article,

                summary: `
Summary for:
${article.title}
                `.trim(),
              })
            );
          }
        );

      /**
       * STEP 3
       * Generate AI script
       */
      const script =
        await step.run(
          'generate-script',
          async () => {
            const headlines =
              summarizedArticles
                .map(
                  (
                    article,
                    index
                  ) =>
                    `${index + 1}. ${
                      article.title
                    }`
                )
                .join('\n');

            return `
Good morning.

Here are your top updates for today.

${headlines}

That's your daily Rozcast briefing.
            `.trim();
          }
        );

      /**
       * STEP 4
       * Save briefing
       */
      const briefing =
        await step.run(
          'save-briefing',
          async () => {
            return saveBriefing({
              userId,

              title:
                'Your Daily Briefing',

              summary:
                'AI generated morning summary',

              script,

              duration: 600,

              language,

              topics,

              articles:
                summarizedArticles.map(
                  (
                    article
                  ) => ({
                    title:
                      article.title,

                    source:
                      article.source,

                    url:
                      article.url,

                    summary:
                      article.summary,
                  })
                ),
            });
          }
        );

      return {
        success: true,

        briefingId:
          briefing.id,

        articleCount:
          summarizedArticles.length,
      };
    }
  );