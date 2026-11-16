type Article = {
  title: string;
};

export function deduplicateArticles<T extends Article>(
  articles: T[]
): T[] {
  const seen =
    new Set<string>();

  return articles.filter(
    (article) => {
      const normalized =
        article.title
          .toLowerCase()
          .trim();

      if (
        seen.has(normalized)
      ) {
        return false;
      }

      seen.add(normalized);

      return true;
    }
  );
}
