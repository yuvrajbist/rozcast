import { adminClient } from '@/lib/supabase/admin';

type SaveBriefingInput = {
  userId: string;

  title: string;

  summary: string;

  script: string;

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

      duration,

      language,

      topics,
    })
    .select()
    .single();

  if (error) {
    throw error;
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