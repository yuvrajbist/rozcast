export const DAILY_CATALOGUE_TOPICS = [
  'India',
  'Business & Markets',
  'Technology',
  'Cricket & Sports',
  'World',
  'Bollywood & Entertainment',
  'Science',
] as const;

export const SCHEDULED_CATALOGUE_LANGUAGE = 'English';

export const FREE_CATALOGUE_LANGUAGES = ['English', 'Hindi'] as const;

export const FREE_CATALOGUE_DURATION = '5 min';
export const FREE_CATALOGUE_DURATION_SECONDS = 5 * 60;
export const DAILY_CATALOGUE_CRON = 'TZ=Asia/Kolkata 0 5 * * *';

export type CatalogueTopic = (typeof DAILY_CATALOGUE_TOPICS)[number];
export type FreeCatalogueLanguage =
  (typeof FREE_CATALOGUE_LANGUAGES)[number];

const TOPIC_ALIASES: Record<string, CatalogueTopic> = {
  Business: 'Business & Markets',
  Sports: 'Cricket & Sports',
  Entertainment: 'Bollywood & Entertainment',
};

export function normalizeCatalogueTopics(topics: readonly string[]) {
  const catalogueTopics = new Set<string>(DAILY_CATALOGUE_TOPICS);

  return [...new Set(topics.map((topic) => TOPIC_ALIASES[topic] ?? topic))]
    .filter((topic): topic is CatalogueTopic => catalogueTopics.has(topic));
}

export function isFreeCatalogueLanguage(
  language: string
): language is FreeCatalogueLanguage {
  return FREE_CATALOGUE_LANGUAGES.some((item) => item === language);
}

export const PERSONALIZED_DURATIONS = ['5 min', '10 min', '30 min'] as const;

export function getPersonalizedDuration(duration: unknown) {
  return PERSONALIZED_DURATIONS.find((option) => option === duration) ?? FREE_CATALOGUE_DURATION;
}
