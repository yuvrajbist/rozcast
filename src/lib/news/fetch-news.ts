import { getIndiaRegionName } from '@/constants/regions';
import { serverEnv } from '@/lib/env/server';
import { deduplicateArticles } from '@/lib/news/deduplicate-articles';
import { buildNewsQuery } from '@/lib/news/build-news-query';

const DEFAULT_ARTICLE_TARGET = 12;
const PAGE_SIZE = 10;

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
  topics: string[],
  articleTarget = DEFAULT_ARTICLE_TARGET
) {
  return searchNews(buildNewsQuery(topics), articleTarget);
}

export async function fetchRegionalNews(region: string, articleTarget = DEFAULT_ARTICLE_TARGET) {
  const name = getIndiaRegionName(region);
  if (!name) throw new Error('Select a supported news region.');

  return searchNews(`"${name}"`, articleTarget, 'in');
}

async function searchNews(query: string, articleTarget: number, country?: string) {
  let articles: GNewsResponse['articles'] = [];
  const maxPages = Math.ceil(articleTarget / PAGE_SIZE);

  for (let page = 1; page <= maxPages; page++) {
    const url =
    `https://gnews.io/api/v4/search?q=${encodeURIComponent(
      query
    )}&lang=en${country ? `&country=${country}` : ''}&max=${PAGE_SIZE}&page=${page}&apikey=${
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
      `News provider request failed (HTTP ${response.status}, page ${page}). ${
        response.status === 400 ? 'The search query was rejected.' :
        response.status === 401 ? 'Check the GNews API key.' :
        response.status === 403 ? 'Check GNews plan access and quota.' :
        response.status === 429 ? 'GNews rate limit reached. Retry later.' :
        'Please retry later.'
      }`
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
    if (articles.length >= articleTarget || data.articles.length < PAGE_SIZE) break;
  }

  return articles.slice(0, articleTarget).map(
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
