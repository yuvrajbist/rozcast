type Article = {
  title: string;

  summary?: string;
};

type BuildPromptInput = {
  language: string;

  duration: string;

  topics: string[];

  articles: Article[];
};

export function buildBriefingPrompt({
  language,
  duration,
  topics,
  articles,
}: BuildPromptInput) {
  const formattedArticles =
    articles
      .map(
        (
          article,
          index
        ) => `
ARTICLE ${index + 1}

Title:
${article.title}

Summary:
${article.summary}
`
      )
      .join('\n');

  return `
You are an elite podcast writer for an AI news audio platform called Rozcast.

Your task is to generate a highly engaging conversational podcast script.

RULES:

- Output ONLY the script.
- Make it sound natural and conversational.
- Use two hosts:
  ALEX and MAYA.
- Keep transitions smooth.
- Avoid robotic phrasing.
- Make it feel like a premium morning podcast.
- Language: ${language}
- Target duration: ${duration}, approximately ${parseInt(duration, 10) * 140} spoken words.
- Cover every selected topic represented by the supplied headlines.
- For longer editions, explain the supplied facts in more depth without inventing details.
- Topics: ${topics.join(', ')}
- Briefly cover each of the ${articles.length} supplied articles within the target duration. Do not invent additional stories.

STRUCTURE:

ALEX:
Opening greeting.

MAYA:
Introduce headlines.

Alternate naturally.

END with:
"That was your daily Rozcast briefing."

ARTICLES:

${formattedArticles}
  `.trim();
}
