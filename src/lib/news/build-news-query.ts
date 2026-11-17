const TOPIC_QUERIES: Record<string, string> = {
  India: 'India',
  'Business & Markets': '(business OR finance OR markets)',
  Technology: '(technology OR software OR "artificial intelligence")',
  'Cricket & Sports': '(cricket OR sports)',
  World: '("world news" OR international)',
  'Bollywood & Entertainment': '(Bollywood OR entertainment)',
  Science: '(science OR research)',
};

export function buildNewsQuery(topics: string[]) {
  if (topics.length === 0 || topics.some((topic) => !Object.hasOwn(TOPIC_QUERIES, topic))) {
    throw new Error('Select a supported news topic.');
  }
  return [...new Set(topics)].map((topic) => TOPIC_QUERIES[topic]).join(' OR ');
}
