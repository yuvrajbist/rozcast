import { inngest } from '@/inngest/client';

import { fetchNews } from '@/lib/news/fetch-news';

import { deduplicateArticles } from '@/lib/news/deduplicate-articles';

import { saveBriefing } from '@/lib/briefings/save-briefing';

import { generateBriefingScript } from '@/lib/ai/generate-briefing-script';

import { generateAudio } from '@/lib/audio/generate-audio';

import { uploadAudio } from '@/lib/storage/upload-audio';

import { deleteTempAudio } from '@/lib/audio/delete-temp-audio';

type NewsArticle = {
  title: string;

  description?: string;

  url?: string;

  source?: string;

  publishedAt?: string;

  summary?: string;

  audioUrl?: string;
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

                summary:
                  article.description ??
                  article.title,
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
            return generateBriefingScript({
              language,

              duration:
                event.data.duration,

              topics,

              articles:
                summarizedArticles.map(
                  (article) => ({
                    title:
                      article.title,

                    summary:
                      article.summary,
                  })
                ),
            });
          }
        );

      console.log(script);  // Debug log to verify script generation
      /**
       * STEP 4
       * Generate audio and upload
       */
      const audioUrl =
        await step.run(
          'generate-audio',
          async () => {
            const audioStream =
              await generateAudio(
                script
              );

            const audioBlob =
              await new Response(
                audioStream
              ).blob();

            return uploadAudio(
              audioBlob
            );
          }
        );
      /**
       * STEP 5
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

              audioUrl,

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