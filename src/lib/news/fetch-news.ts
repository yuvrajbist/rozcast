import { serverEnv } from '@/lib/env/server';
import { deduplicateArticles } from '@/lib/news/deduplicate-articles';

const ARTICLE_TARGET = 12;
const PAGE_SIZE = 10;
const MAX_PAGES = 2;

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

  let articles: GNewsResponse['articles'] = [];

  for (let page = 1; page <= MAX_PAGES; page++) {
    const url =
    `https://gnews.io/api/v4/search?q=${encodeURIComponent(
      query
    )}&lang=en&max=${PAGE_SIZE}&page=${page}&apikey=${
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

    if (!Array.isArray(data.articles)) throw new Error('News provider returned an invalid response.');
    const validArticles = data.articles.filter((article) =>
      typeof article?.title === 'string' && article.title.trim().length > 0 &&
      typeof article.url === 'string' && /^https?:\/\//i.test(article.url) &&
      typeof article.source?.name === 'string'
    );
    articles = deduplicateArticles([...articles, ...validArticles]);
    if (articles.length >= ARTICLE_TARGET || data.articles.length < PAGE_SIZE) break;
  }

  return articles.slice(0, ARTICLE_TARGET).map(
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
