import {
  getPersonalizedDuration,
  isFreeCatalogueLanguage,
  normalizeCatalogueTopics,
} from '@/constants/catalogue';
import { getIndiaRegionName, REGIONAL_NEWS_TOPIC } from '@/constants/regions';
import { generateBriefingEvent } from '@/inngest/events';
import { buildBriefingCacheIdentity, buildRegionalBriefingCacheKey } from '@/lib/briefings/cache-key';
import { ensureBriefing } from '@/lib/briefings/ensure-briefing';
import type { PaidEditionKind } from '@/lib/briefings/generation-progress';
import { getSavedRegion } from '@/lib/region/region-preference';
import type { Profile } from '@/types/database';

type Preferences = Pick<Profile, 'id' | 'preferred_topics' | 'preferred_language' | 'preferred_duration'>;

export function getPaidEdition(kind: PaidEditionKind, profile: Preferences, date: Date, metadata: Record<string, unknown>) {
  const regional = kind === 'regional';
  const region = regional ? getSavedRegion(metadata) : null;
  const regionName = regional ? getIndiaRegionName(region) : null;
  if (regional && (!region || !regionName)) return null;

  const topics = regional ? [REGIONAL_NEWS_TOPIC] : normalizeCatalogueTopics(profile.preferred_topics);
  if (!topics.length) return null;

  const identity = buildBriefingCacheIdentity({
    topics,
    date,
    language: isFreeCatalogueLanguage(profile.preferred_language) ? profile.preferred_language : 'English',
    duration: getPersonalizedDuration(regional ? metadata.preferred_regional_duration : profile.preferred_duration),
  });

  return {
    identity: {
      ...identity,
      cacheKey: region && regionName
        ? buildRegionalBriefingCacheKey(date, profile.id, region, identity.language, identity.durationMinutes)
        : `personalized:v1:${identity.briefingDate}:${profile.id}`,
    },
    title: regionName ? `${regionName} Regional News` : 'Your Daily Briefing',
    userId: profile.id,
    region: regional ? region ?? undefined : undefined,
  };
}

export async function preparePaidEdition(edition: NonNullable<ReturnType<typeof getPaidEdition>>) {
  const { briefing, shouldGenerate } = await ensureBriefing(edition);
  const event = shouldGenerate && briefing.cache_key ? {
    briefingId: briefing.id,
    cacheKey: briefing.cache_key,
    topics: briefing.topics,
    language: briefing.language,
    duration: getPersonalizedDuration(`${briefing.duration / 60} min`),
    durationSeconds: briefing.duration,
    region: edition.region,
    queuedAt: briefing.updated_at,
  } : null;
  return { id: briefing.id, event };
}

export function createPaidEditionEvent(data: Parameters<typeof generateBriefingEvent.create>[0]) {
  const event = generateBriefingEvent.create(data);
  return data.queuedAt ? { ...event, id: `paid:${data.briefingId}:${data.queuedAt}` } : event;
}
