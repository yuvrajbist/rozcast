import { adminClient } from '@/lib/supabase/admin';

type SaveBriefingInput = {
  userId: string;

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
  userId,
  title,
  summary,
  script,
  audioUrl,
  duration,
  language,
  topics,
  articles,
}: SaveBriefingInput) {
  const {
    data: briefing,
    error,
  } = await adminClient
    .from('briefings')
    .insert({
      user_id: userId,

      title,

      summary,

      script,

      audio_url: audioUrl,

      duration,

      language,

      topics,

      status: 'ready',

      generated_at:
        new Date().toISOString(),
    })
    .select()
    .single();

  console.log(JSON.stringify(error, null, 2));
  
  if (error) {
    throw error;
  }

  /**
   * Save related articles
   */
  if (articles.length > 0) {
    const {
      error: articlesError,
    } = await adminClient
      .from('articles')
      .insert(
        articles.map(
          (article) => ({
            briefing_id:
              briefing.id,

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

  return briefing;
}
