import { serverEnv } from '@/lib/env/server';

type GNewsResponse = {
  articles: {
    title: string;

    description: string;

    url: string;

    publishedAt: string;

    source: {
      name: string;
    };
  }[];
};

export async function fetchNews(
  topics: string[]
) {
  const query =
    topics.join(' OR ');

  const url =
    `https://gnews.io/api/v4/search?q=${encodeURIComponent(
      query
    )}&lang=en&max=10&apikey=${
      serverEnv.GNEWS_API_KEY
    }`;

  const response =
    await fetch(url, {
      next: {
        revalidate: 60 * 30,
      },
    });

  if (!response.ok) {
    throw new Error(
      'Failed to fetch news'
    );
  }

  const data =
    (await response.json()) as GNewsResponse;

  return data.articles.map(
    (article) => ({
      title: article.title,

      description:
        article.description,

      url: article.url,

      source:
        article.source.name,

      publishedAt:
        article.publishedAt,
    })
  );
}
