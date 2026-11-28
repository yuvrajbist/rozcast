import { inngest } from '@/inngest/client';
import { generateBriefingEvent } from '@/inngest/events';

import { getIndiaRegionName } from '@/constants/regions';
import { fetchNews, fetchRegionalNews } from '@/lib/news/fetch-news';

import { deduplicateArticles } from '@/lib/news/deduplicate-articles';

import { saveBriefing } from '@/lib/briefings/save-briefing';

import { generateBriefingScript } from '@/lib/ai/generate-briefing-script';

import { generateAudio, splitDialogue } from '@/lib/audio/generate-audio';

import { uploadAudio } from '@/lib/storage/upload-audio';
import { buildBriefingAudioPath } from '@/lib/briefings/cache-key';
import { getTopicFeedback, isPersonalizedDailyBriefing } from '@/lib/briefings/topic-feedback';
import { adminClient } from '@/lib/supabase/admin';

type NewsArticle = {
  title: string;
  topic?: string;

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
          .eq('id', originalEvent.data.briefingId)
          .eq('cache_key', originalEvent.data.cacheKey)
          .neq('status', 'ready');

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
        region,
        queuedAt,
      } = event.data;

      const existing = await step.run('check-existing-edition', async () => {
        const { data, error } = await adminClient.from('briefings')
          .select('id, status, audio_url, scope, user_id, metadata, updated_at').eq('id', briefingId)
          .eq('cache_key', cacheKey).single();
        if (error) throw error;
        return data;
      });
      if (existing.status === 'ready' && existing.audio_url) {
        return { success: true, briefingId, reused: true };
      }

      if (queuedAt && (existing.status !== 'queued' || existing.updated_at !== queuedAt)) {
        return { success: false, briefingId, superseded: true };
      }

      const metadata = existing.metadata && typeof existing.metadata === 'object' && !Array.isArray(existing.metadata)
        ? existing.metadata : {};
      async function saveProgress(progress: number) {
        if (existing.scope !== 'personalized') return;
        const { error } = await adminClient.from('briefings')
          .update({ metadata: { ...metadata, generation_progress: progress } })
          .eq('id', briefingId).eq('cache_key', cacheKey).eq('status', 'generating');
        if (error) throw error;
      }

      if (existing.scope === 'personalized' && existing.user_id) {
        const ownerId = existing.user_id;
        const paid = await step.run('verify-paid-plan', async () => {
          const { data, error } = await adminClient.from('profiles')
            .select('plan').eq('id', ownerId).maybeSingle();
          if (error) throw error;
          return data?.plan === 'paid';
        });
        if (!paid) {
          await step.run('cancel-unentitled-briefing', async () => {
            const { error } = await adminClient.from('briefings')
              .update({ status: 'failed', error_message: 'Paid plan required.' })
              .eq('id', briefingId).neq('status', 'ready');
            if (error) throw error;
          });
          return { success: false, briefingId };
        }
      }

      const regionName = getIndiaRegionName(region);
      const personalizedDaily = isPersonalizedDailyBriefing({ ...existing, cache_key: cacheKey });
      if ((region !== undefined || cacheKey.startsWith('regional:')) &&
          (!region || !regionName || existing.scope !== 'personalized' || !existing.user_id ||
            !cacheKey.startsWith('regional:'))) {
        throw new Error('Invalid regional edition.');
      }

      await step.run('mark-generating', async () => {
        const { error: briefingError } = await adminClient
          .from('briefings')
          .update({
            status: 'generating',
            error_message: null,
            ...(existing.scope === 'personalized' && { metadata: { ...metadata, generation_progress: 5 } }),
          })
          .eq('id', briefingId)
          .eq('cache_key', cacheKey);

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
            const feedback = personalizedDaily && existing.user_id
              ? await getTopicFeedback(existing.user_id, topics)
              : null;
            const { durationSeconds } = event.data;
            const personalized = personalizedDaily || Boolean(region);
            const articleLimit = personalized && durationSeconds === 600 ? 24
              : personalized && durationSeconds === 1800 ? 36
              : Math.max(12, durationSeconds / 60);
            const byTopic = region
              ? [await fetchRegionalNews(region, articleLimit)]
              : await Promise.all(topics.map((topic) =>
                  fetchNews([topic], personalizedDaily ? articleLimit : undefined)
                ));
            const candidates = byTopic.flatMap((items, topicIndex) => {
              const topic = topics[topicIndex];
              const choice = feedback?.get(topic);
              const weight = choice === 'interested' ? 2 : choice === 'not_interested' ? 0.5 : 1;
              return items.map((article, index) => ({
                article: personalizedDaily ? { ...article, topic } : article,
                round: index / weight,
                weight,
              }));
            });
            // Give each topic a first slot, then fill the brief at the preferred rates.
            candidates.sort((a, b) => a.round - b.round || b.weight - a.weight);
            const uniqueArticles = deduplicateArticles(candidates.map(({ article }) => article))
              .slice(0, articleLimit);
            if (uniqueArticles.length === 0) {
              throw new Error('No valid news articles available for this edition.');
            }
            return uniqueArticles;
          }
        );
      const coveredTopics = personalizedDaily && articles.some((article) => article.topic)
        ? topics.filter((topic) => articles.some((article) => article.topic === topic))
        : topics;

      if (existing.scope === 'personalized') {
        await step.run('progress-news-fetched', () => saveProgress(25));
      }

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

              topics: regionName ? [`Regional news from ${regionName}`] : coveredTopics,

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

      if (existing.scope === 'personalized') {
        await step.run('progress-script-written', () => saveProgress(45));
      }

      /**
       * STEP 4
       * Generate audio and upload
       */
      const chunks = splitDialogue(script);
      const audioPath = buildBriefingAudioPath(cacheKey);
      const partPaths: string[] = [];
      for (const [index, chunk] of chunks.entries()) {
        const path = chunks.length === 1 ? audioPath : `parts/${briefingId}/${index}.mp3`;
        partPaths.push(await step.run(`generate-audio-part-${index}`, async () =>
          uploadAudio(await generateAudio(chunk), path)
        ));
        if (existing.scope === 'personalized') {
          const progress = 45 + Math.floor(45 * (index + 1) / chunks.length);
          await step.run(`progress-audio-part-${index}`, () => saveProgress(progress));
        }
      }

      const audioUrl = chunks.length === 1 ? partPaths[0] : await step.run('assemble-audio', async () => {
        const bucket = adminClient.storage.from('briefings');
        const blobs = [];
        for (const path of partPaths) {
          const { data, error } = await bucket.download(path);
          if (error) throw error;
          blobs.push(data);
        }
        return uploadAudio(new Blob(blobs, { type: 'audio/mpeg' }), audioPath);
      });
      if (existing.scope === 'personalized') {
        await step.run('progress-audio-uploaded', () => saveProgress(95));
      }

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

              title: regionName
                ? `${regionName} Regional News`
                : existing.scope === 'personalized' ? 'Your Daily Briefing' : `${topics.join(' & ')} Daily Briefing`,

              summary:
                'AI generated morning summary',

              script,

              duration:
                event.data.durationSeconds,

              language,

              topics: coveredTopics,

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

      if (chunks.length > 1) {
        await step.run('remove-staged-audio', async () => {
          const { error } = await adminClient.storage.from('briefings').remove(partPaths);
          if (error) console.error('Unable to remove staged briefing audio', error.message);
        });
      }

      return {
        success: true,

        briefingId:
          briefing.id,

        articleCount:
          summarizedArticles.length,
      };
    }
  );
