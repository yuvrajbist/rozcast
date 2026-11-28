import Link from 'next/link';
import { getBriefingAudioUrl } from '@/lib/briefings/audio-url';
import { LockKeyhole } from 'lucide-react';
import { AppContainer } from '@/components/layout/app-container';
import { SectionHeader } from '@/components/app/section-header';
import { PlaySelectedTopics } from '@/components/player/play-selected-topics';
import { TopicCard } from '@/components/topics/topic-card';
import { getProfile } from '@/features/auth/get-profile';
import {
  DAILY_CATALOGUE_TOPICS,
  FREE_CATALOGUE_DURATION_SECONDS,
  isFreeCatalogueLanguage,
  normalizeCatalogueTopics,
} from '@/constants/catalogue';
import { getDailyCatalogue } from '@/lib/briefings/get-daily-catalogue';

export default async function DashboardPage() {
  const profile = await getProfile();
  const language = isFreeCatalogueLanguage(profile.preferred_language)
    ? profile.preferred_language : 'English';
  const catalogue = await getDailyCatalogue({
    topics: DAILY_CATALOGUE_TOPICS,
    language,
    durationSeconds: FREE_CATALOGUE_DURATION_SECONDS,
  });
  const selectedTopics = normalizeCatalogueTopics(profile.preferred_topics);
  const orderedTopics = [...new Set([...selectedTopics, ...DAILY_CATALOGUE_TOPICS])];
  const availableTracks = orderedTopics.flatMap((topic) => {
    const briefing = catalogue.find((edition) => edition.topic === topic)?.briefing;
    if (!briefing?.audio_url) return [];

    return [{
      topic,
      track: {
        id: briefing.id,
        title: briefing.title,
        category: `${topic} · ${language}`,
        duration: briefing.duration,
        audioUrl: getBriefingAudioUrl(briefing.id),
      },
    }];
  });
  const readyCount = availableTracks.length;
  const selectedTracks = availableTracks
    .filter(({ topic }) => selectedTopics.includes(topic))
    .map(({ track }) => track);
  const allTracks = availableTracks.map(({ track }) => track);
  const isFree = profile.plan !== 'paid';
  const currentDate = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata', weekday: 'long', month: 'long', day: 'numeric',
  }).format(new Date());

  return (
    <AppContainer className="space-y-10 py-8">
      <section className="space-y-3">
        <p className="text-sm text-muted-foreground">{currentDate}</p>
        <h1 className="font-heading text-5xl leading-none text-foreground">Your news, ready to listen.</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
          {readyCount > 0
            ? `${readyCount} ${language} topic edition${readyCount === 1 ? ' is' : 's are'} available below.`
            : `Check Topics for available ${language} audio.`}
        </p>
      </section>

      <div className="grid grid-cols-2 gap-3 sm:gap-x-6">
        <section className="row-span-2 grid min-w-0 grid-rows-subgrid">
          <SectionHeader title="Daily Briefings" />
          <div className="space-y-3 rounded-3xl border border-premium/30! bg-surface p-3 sm:p-6">
            <div className="flex items-center gap-2 text-sm text-premium">
              {isFree && <LockKeyhole aria-hidden="true" className="h-4 w-4 shrink-0" />}
              <span>{isFree ? 'Locked · Premium feature' : 'Personalized daily briefing'}</span>
            </div>
            <p className="text-sm text-muted-foreground">
              {isFree
                ? 'Personalized daily briefings are reserved for paid plans. Listen to free audio by topic below.'
                : 'Listen to your personalized daily briefing on For You.'}
            </p>
            {!isFree && <Link href="/for-you" className="text-sm text-premium hover:underline">Open For You</Link>}
          </div>
        </section>

        <section className="row-span-2 grid min-w-0 grid-rows-subgrid">
          <SectionHeader title="Regional News" />
          <div className="space-y-3 rounded-3xl border border-premium/30! bg-surface p-3 sm:p-6">
            <div className="flex items-center gap-2 text-sm text-premium">
              {isFree && <LockKeyhole aria-hidden="true" className="h-4 w-4 shrink-0" />}
              <span>{isFree ? 'Locked · Premium feature' : 'News from your region'}</span>
            </div>
            <p className="text-sm text-muted-foreground">
              {isFree
                ? 'Regional news briefings are included with paid plans.'
                : 'Generate or listen to news from your saved region on For You.'}
            </p>
            {!isFree && (
              <Link href="/for-you#regional-news" className="text-sm text-premium hover:underline">
                Open Regional News
              </Link>
            )}
          </div>
        </section>
      </div>

      <section className="space-y-5">
        <SectionHeader title="Topics" />
        <p className="text-sm text-muted-foreground">{language} audio by topic. Previous editions are labelled while new audio is prepared.</p>
        <PlaySelectedTopics tracks={selectedTracks} selectedCount={selectedTopics.length} />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4 lg:gap-6">
          {catalogue.map(({ topic, briefing, isFallback, status }) => (
            <TopicCard key={topic} title={topic}
              briefingId={briefing?.audio_url ? briefing.id : undefined}
              tracks={allTracks} editionDate={briefing?.briefing_date} isFallback={isFallback} status={status} />
          ))}
        </div>
      </section>
    </AppContainer>
  );
}
