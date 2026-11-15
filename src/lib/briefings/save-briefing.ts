import { adminClient } from '@/lib/supabase/admin';

type SaveBriefingInput = {
  briefingId: string;

  cacheKey: string;

  title: string;

  summary: string;

  script: string;

  audioUrl?: string;

  duration: number;

  language: string;

  topics: string[];

  articles: {
    title: string;

    source?: string;

    url?: string;

    summary?: string;
  }[];
};

export async function saveBriefing({
  briefingId,
  cacheKey,
  title,
  summary,
  script,
  audioUrl,
  duration,
  language,
  topics,
  articles,
}: SaveBriefingInput) {
  const { error: deleteArticlesError } = await adminClient
    .from('articles')
    .delete()
    .eq('briefing_id', briefingId);

  if (deleteArticlesError) {
    throw deleteArticlesError;
  }

  if (articles.length > 0) {
    const {
      error: articlesError,
    } = await adminClient
      .from('articles')
      .insert(
        articles.map(
          (article) => ({
            briefing_id:
              briefingId,

            title:
              article.title,

            source:
              article.source,

            url:
              article.url,

            summary:
              article.summary,
          })
        )
      );

    if (articlesError) {
      throw articlesError;
    }
  }

  const { data: briefing, error } = await adminClient
    .from('briefings')
    .update({
      title,
      summary,
      script,
      audio_url: audioUrl,
      duration,
      language,
      topics,
      status: 'ready',
      error_message: null,
      generated_at: new Date().toISOString(),
    })
    .eq('id', briefingId)
    .eq('cache_key', cacheKey)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return briefing;
}
