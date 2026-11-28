const INDIA_TIME_ZONE = 'Asia/Kolkata';

type BriefingCacheInput = {
  topics: string[];
  language: string;
  duration: string;
  date?: Date;
};

export type BriefingCacheIdentity = {
  cacheKey: string;
  briefingDate: string;
  durationMinutes: number;
  durationSeconds: number;
  language: string;
  topics: string[];
};

export function buildBriefingCacheIdentity({
  topics,
  language,
  duration,
  date = new Date(),
}: BriefingCacheInput): BriefingCacheIdentity {
  const durationMinutes = parseDurationMinutes(duration);
  const normalizedLanguage = language.trim();
  const normalizedTopics = [...new Set(topics.map((topic) => topic.trim()))]
    .filter(Boolean)
    .sort((left, right) => left.localeCompare(right));

  if (!normalizedLanguage) {
    throw new Error('A briefing language is required.');
  }

  if (normalizedTopics.length === 0) {
    throw new Error('Select at least one topic before generating a briefing.');
  }

  const briefingDate = getIndiaDateKey(date);
  const languageKey = toCacheSegment(normalizedLanguage);
  const topicsKey = normalizedTopics.map(toCacheSegment).join('+');

  return {
    cacheKey: [
      'daily',
      'v1',
      briefingDate,
      languageKey,
      durationMinutes,
      topicsKey,
    ].join(':'),
    briefingDate,
    durationMinutes,
    durationSeconds: durationMinutes * 60,
    language: normalizedLanguage,
    topics: normalizedTopics,
  };
}

export function buildRegionalBriefingCacheKey(date: Date, userId: string, region: string, language: string, durationMinutes: number) {
  const base = `regional:v1:${getIndiaDateKey(date)}:${userId}:${region}:${language}`;
  return durationMinutes === 5 ? base : `${base}:${durationMinutes}`;
}

export function buildBriefingAudioPath(cacheKey: string) {
  return `${cacheKey.split(':').map(toCacheSegment).join('/')}.mp3`;
}

export function getIndiaDateKey(date = new Date()) {
  return getDateInTimeZone(date, INDIA_TIME_ZONE);
}

export function getPreviousIndiaDateKey(dateKey: string) {
  const date = new Date(`${dateKey}T12:00:00+05:30`);

  if (Number.isNaN(date.getTime())) {
    throw new Error(`Invalid briefing date: ${dateKey}`);
  }

  date.setUTCDate(date.getUTCDate() - 1);

  return getIndiaDateKey(date);
}

function parseDurationMinutes(duration: string) {
  const match = /^(5|10|30)\s*min$/i.exec(duration.trim());

  if (!match) {
    throw new Error(`Unsupported briefing duration: ${duration}`);
  }

  return Number(match[1]);
}

function getDateInTimeZone(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value;

  const year = part('year');
  const month = part('month');
  const day = part('day');

  if (!year || !month || !day) {
    throw new Error('Unable to determine the briefing date.');
  }

  return `${year}-${month}-${day}`;
}

function toCacheSegment(value: string | number) {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
