import { LockKeyhole } from 'lucide-react';
import Link from 'next/link';
import { SectionHeader } from '@/components/app/section-header';
import { BriefingCard } from '@/components/briefings/briefing-card';
import { AppContainer } from '@/components/layout/app-container';
import { PlaySelectedTopics } from '@/components/player/play-selected-topics';
import { TopicCard } from '@/components/topics/topic-card';
import {
  type CatalogueTopic,
  FREE_CATALOGUE_DURATION_SECONDS,
  isFreeCatalogueLanguage,
  normalizeCatalogueTopics,
} from '@/constants/catalogue';
import { getProfile } from '@/features/auth/get-profile';
import { getIndiaDateKey } from '@/lib/briefings/cache-key';
import { getDailyCatalogue } from '@/lib/briefings/get-daily-catalogue';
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
  const isFree = profile.plan === 'free';
  const [catalogue, personalized] = await Promise.all([
    selectedTopics.length
      ? getDailyCatalogue({
        topics: selectedTopics,
        language,
        durationSeconds: FREE_CATALOGUE_DURATION_SECONDS,
        date,
      })
      : [],
    !isFree && selectedTopics.length
      ? getPersonalizedEdition(profile.id, selectedTopics, profile.preferred_language, date)
      : undefined,
  ]);

  const playable = catalogue.flatMap(({ topic, briefing, isFallback }) =>
    briefing?.audio_url ? [{
      isFallback,
      track: {
        id: briefing.id,
        title: briefing.title,
        category: `${topic} · ${language}`,
        duration: briefing.duration,
        audioUrl: briefing.audio_url,
      },
    }] : []
  );
  const tracks = playable.map(({ track }) => track);
  const todayTracks = playable.filter(({ isFallback }) => !isFallback).map(({ track }) => track);

  return (
    <AppContainer className="space-y-10 py-8">
      <header className="space-y-2">
        <p className="text-sm text-muted-foreground">{editionDate.format(date)}</p>
        <h1 className="font-heading text-5xl leading-none">For You</h1>
      </header>

      <section className="space-y-4">
        <SectionHeader title="Your daily briefing" />
        {personalized?.audio_url ? (
          <BriefingCard
            id={personalized.id}
            title={personalized.title}
            category={personalized.language}
            duration={personalized.duration}
            audioUrl={personalized.audio_url}
          />
        ) : (
          <div className="space-y-4 rounded-3xl border border-border bg-surface p-6">
            {isFree ? (
              <p className="flex items-center gap-2 text-sm text-premium">
                <LockKeyhole aria-hidden="true" className="h-4 w-4 shrink-0" />
                Personalized daily briefings are available on paid plans.
              </p>
            ) : selectedTopics.length === 0 ? (
              <p className="text-sm text-muted-foreground">Choose topics to build your daily briefing.</p>
            ) : todayTracks.length === 0 ? (
              <p className="text-sm text-muted-foreground">Today’s briefing is unavailable. Check your topics below for previous editions.</p>
            ) : (
              <>
                <p className="text-sm text-muted-foreground">
                  Listen to today’s available editions in your topic order.
                </p>
                <PlaySelectedTopics
                  tracks={todayTracks}
                  selectedCount={selectedTopics.length}
                  label="Play today’s briefing"
                />
              </>
            )}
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

async function getPersonalizedEdition(
  userId: string,
  selectedTopics: readonly CatalogueTopic[],
  language: string,
  date: Date,
) {
  const supabase = await createClient();
  const { data, error } = await supabase.from('briefings')
    .select('id, title, language, duration, audio_url, topics')
    .eq('user_id', userId)
    .eq('scope', 'personalized')
    .eq('briefing_date', getIndiaDateKey(date))
    .eq('language', language)
    .eq('status', 'ready')
    .not('audio_url', 'is', null)
    .order('generated_at', { ascending: false, nullsFirst: false })
    .order('id');

  if (error) throw error;

  return data.find(({ topics, audio_url: audioUrl }) => {
    const editionTopics = normalizeCatalogueTopics(topics);
    return audioUrl && editionTopics.length === selectedTopics.length
      && selectedTopics.every((topic) => editionTopics.includes(topic));
  });
}
