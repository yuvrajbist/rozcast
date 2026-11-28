import { getBriefingAudioUrl } from '@/lib/briefings/audio-url';
import { LockKeyhole } from 'lucide-react';
import Link from 'next/link';
import { SectionHeader } from '@/components/app/section-header';
import { GeneratePaidEdition } from '@/components/briefings/generate-paid-edition';
import { BriefingCard } from '@/components/briefings/briefing-card';
import { AppContainer } from '@/components/layout/app-container';
import { PlaySelectedTopics } from '@/components/player/play-selected-topics';
import { TopicCard } from '@/components/topics/topic-card';
import {
  FREE_CATALOGUE_DURATION_SECONDS,
  isFreeCatalogueLanguage,
  SCHEDULED_CATALOGUE_LANGUAGE,
  normalizeCatalogueTopics,
} from '@/constants/catalogue';
import { getIndiaRegionName, REGIONAL_NEWS_TOPIC } from '@/constants/regions';
import { getUser } from '@/features/auth/get-user';
import { getProfile } from '@/features/auth/get-profile';
import { buildRegionalBriefingCacheKey, getIndiaDateKey } from '@/lib/briefings/cache-key';
import { getGenerationProgress } from '@/lib/briefings/generation-progress';
import { getDailyCatalogue } from '@/lib/briefings/get-daily-catalogue';
import { getSavedRegion } from '@/lib/region/region-preference';
import { createClient } from '@/lib/supabase/server';

const editionDate = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  weekday: 'long',
  month: 'long',
  day: 'numeric',
});

export default async function ForYouPage() {
  const profile = await getProfile();
  const date = new Date();
  const selectedTopics = normalizeCatalogueTopics(profile.preferred_topics);
  const language = isFreeCatalogueLanguage(profile.preferred_language)
    ? profile.preferred_language
    : 'English';
  const isPaid = profile.plan === 'paid';
  const region = isPaid ? getSavedRegion((await getUser()).user_metadata) : null;
  const regionName = getIndiaRegionName(region);
  const [catalogue, personalized, regional] = await Promise.all([
    selectedTopics.length
      ? getDailyCatalogue({
        topics: selectedTopics,
        language: SCHEDULED_CATALOGUE_LANGUAGE,
        durationSeconds: FREE_CATALOGUE_DURATION_SECONDS,
        date,
      })
      : [],
    isPaid
      ? getPersonalizedEdition(profile.id, date)
      : undefined,
    region
      ? getRegionalEdition(profile.id, buildRegionalBriefingCacheKey(date, profile.id, region, language))
      : undefined,
  ]);

  const tracks = catalogue.flatMap(({ topic, briefing }) =>
    briefing?.audio_url ? [{
      id: briefing.id,
      title: briefing.title,
      category: `${topic} · ${SCHEDULED_CATALOGUE_LANGUAGE}`,
      duration: briefing.duration,
      audioUrl: getBriefingAudioUrl(briefing.id),
    }] : []
  );

  return (
    <AppContainer className="space-y-10 py-8">
      <header className="space-y-2">
        <p className="text-sm text-muted-foreground">{editionDate.format(date)}</p>
        <h1 className="font-heading text-5xl leading-none">For You</h1>
      </header>

      <section className="space-y-4">
        <SectionHeader title="Your daily briefing" />
        {personalized?.status === 'ready' && personalized.audio_url ? (
          <BriefingCard
            id={personalized.id}
            title={personalized.title}
            category={`${personalized.topics.join(' · ')} · ${personalized.language}`}
            duration={personalized.duration}
            audioUrl={getBriefingAudioUrl(personalized.id)}
          />
        ) : (
          <div className="space-y-4 rounded-3xl border border-premium/30! bg-surface p-6">
            {!isPaid ? (
              <p className="flex items-center gap-2 text-sm text-premium">
                <LockKeyhole aria-hidden="true" className="h-4 w-4 shrink-0" />
                Personalized daily briefings are included with Paid.
              </p>
            ) : selectedTopics.length === 0 && !personalized ? (
              <p className="text-sm text-muted-foreground">Choose topics to build your daily briefing.</p>
            ) : (
              <GeneratePaidEdition
                key={getIndiaDateKey(date)}
                kind="personalized"
                initial={personalized ? getGenerationProgress(personalized) : null}
                canGenerate={selectedTopics.length > 0}
              />
            )}
            {isPaid && <Link href="/account" className="text-sm text-premium hover:underline">Edit briefing preferences</Link>}
          </div>
        )}
      </section>

      <section id="regional-news" className="space-y-4">
        <SectionHeader title="Regional News" />
        {regional?.status === 'ready' && regional.audio_url ? (
          <BriefingCard
            id={regional.id}
            title={regional.title}
            category={`${REGIONAL_NEWS_TOPIC} · ${regional.language}`}
            duration={regional.duration}
            audioUrl={getBriefingAudioUrl(regional.id)}
          />
        ) : (
          <div className="space-y-4 rounded-3xl border border-premium/30! bg-surface p-6">
            {!isPaid ? (
              <p className="flex items-center gap-2 text-sm text-premium">
                <LockKeyhole aria-hidden="true" className="h-4 w-4 shrink-0" />
                Regional News is included with Paid.
              </p>
            ) : regionName ? (
              <>
                <p className="text-sm text-muted-foreground">News from {regionName}</p>
                <GeneratePaidEdition
                  key={`${getIndiaDateKey(date)}:${region}:${language}`}
                  kind="regional"
                  initial={regional ? getGenerationProgress(regional) : null}
                  canGenerate
                />
              </>
            ) : (
              <p className="text-sm text-muted-foreground">Choose a state or union territory to get regional news.</p>
            )}
            {isPaid && <Link href="/account" className="text-sm text-premium hover:underline">{regionName ? 'Edit region' : 'Choose region'}</Link>}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SectionHeader title="Your topics" />
          <Link href="/account" className="text-sm text-primary">
            {selectedTopics.length ? 'Edit topics' : 'Choose topics'}
          </Link>
        </div>
        {selectedTopics.length === 0 ? (
          <p className="text-sm text-muted-foreground">Select topics to see their latest audio here.</p>
        ) : (
          <>
            <PlaySelectedTopics tracks={tracks} selectedCount={selectedTopics.length} />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {catalogue.map(({ topic, briefing, isFallback, status }) => (
                <TopicCard
                  key={topic}
                  title={topic}
                  tracks={tracks}
                  briefingId={briefing?.audio_url ? briefing.id : undefined}
                  editionDate={briefing?.briefing_date}
                  isFallback={isFallback}
                  status={status}
                />
              ))}
            </div>
          </>
        )}
      </section>
    </AppContainer>
  );
}

async function getPersonalizedEdition(userId: string, date: Date) {
  const supabase = await createClient();
  const { data, error } = await supabase.from('briefings')
    .select('id, title, language, duration, audio_url, topics, status, metadata, updated_at')
    .eq('user_id', userId)
    .eq('scope', 'personalized')
    .eq('briefing_date', getIndiaDateKey(date))
    .not('topics', 'cs', `{"${REGIONAL_NEWS_TOPIC}"}`)
    .order('created_at', { ascending: false })
    .order('id')
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return data;
}

async function getRegionalEdition(userId: string, cacheKey: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from('briefings')
    .select('id, title, language, duration, audio_url, status, metadata, updated_at')
    .eq('user_id', userId)
    .eq('scope', 'personalized')
    .eq('cache_key', cacheKey)
    .maybeSingle();

  if (error) throw error;
  return data;
}
