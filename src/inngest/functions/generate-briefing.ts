import { inngest } from '@/inngest/client';
import { generateBriefingEvent } from '@/inngest/events';

import { fetchNews } from '@/lib/news/fetch-news';

import { deduplicateArticles } from '@/lib/news/deduplicate-articles';

import { saveBriefing } from '@/lib/briefings/save-briefing';

import { generateBriefingScript } from '@/lib/ai/generate-briefing-script';

import { generateAudio } from '@/lib/audio/generate-audio';

import { uploadAudio } from '@/lib/storage/upload-audio';
import { buildBriefingAudioPath } from '@/lib/briefings/cache-key';
import { adminClient } from '@/lib/supabase/admin';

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

      singleton: {
        key: 'event.data.cacheKey',
        mode: 'skip',
      },

      retries: 3,

      onFailure: async ({ event }) => {
        const originalEvent = event.data.event;
        const message = event.data.error.message;

        const { error } = await adminClient
          .from('briefings')
          .update({
            status: 'failed',
            error_message: message,
          })
          .eq('id', originalEvent.data.briefingId);

        if (error) {
          throw error;
        }
      },

      triggers: [generateBriefingEvent],
    },

    async ({ event, step }) => {
      const {
        briefingId,
        cacheKey,
        topics,
        language,
      } = event.data;

      await step.run('mark-generating', async () => {
        const { error: briefingError } = await adminClient
          .from('briefings')
          .update({
            status: 'generating',
            error_message: null,
          })
          .eq('id', briefingId);

        if (briefingError) {
          throw briefingError;
        }

      });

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
              audioBlob,
              buildBriefingAudioPath(cacheKey)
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
              briefingId,

              cacheKey,

              title:
                'Your Daily Briefing',

              summary:
                'AI generated morning summary',

              script,

              duration:
                event.data.durationSeconds,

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
