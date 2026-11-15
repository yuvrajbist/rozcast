import { AppContainer } from '@/components/layout/app-container';

import { SectionHeader } from '@/components/app/section-header';

import { TopicCard } from '@/components/topics/topic-card';

import { BriefingCard } from '@/components/briefings/briefing-card';

import { getProfile } from '@/features/auth/get-profile';

import {
  FREE_CATALOGUE_DURATION_SECONDS,
  isFreeCatalogueLanguage,
  normalizeCatalogueTopics,
} from '@/constants/catalogue';
import { getDailyCatalogue } from '@/lib/briefings/get-daily-catalogue';


export default async function DashboardPage() {
  const profile = await getProfile();

	const selectedTopics = normalizeCatalogueTopics(profile.preferred_topics);
	const topics =
		selectedTopics.length > 0
			? selectedTopics
			: normalizeCatalogueTopics(['Technology', 'Business']);
	const language = isFreeCatalogueLanguage(profile.preferred_language)
		? profile.preferred_language
		: 'English';
	const catalogue = await getDailyCatalogue({
		topics,
		language,
		durationSeconds: FREE_CATALOGUE_DURATION_SECONDS,
	});
	const readyItems = catalogue.filter((item) => item.briefing?.audio_url);
	const fallbackCount = readyItems.filter((item) => item.isFallback).length;

	const currentDate = new Intl.DateTimeFormat('en-IN', {
		timeZone: 'Asia/Kolkata',
		weekday: 'long',
		month: 'long',
		day: 'numeric',
	}).format(new Date());

  return (
    <AppContainer className="space-y-10 py-8">
      {/* Greeting */}
      <section className="space-y-3">
        <p className="text-sm text-muted-foreground">
          {currentDate}
        </p>

        <h1 className="font-heading text-5xl leading-none text-foreground">
          Good morning.
        </h1>

        <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
          {readyItems.length > 0
            ? `${readyItems.length} ${language} briefings are ready for you.`
            : `Today's ${language} briefings are still being prepared.`}
        </p>
      </section>

      <section className="space-y-5">
        <SectionHeader
          title="Today’s catalogue"
          action="See all"
        />

        {readyItems.length > 0 ? (
          <div className="space-y-5">
            {fallbackCount > 0 && (
              <p className="text-xs leading-relaxed text-muted-foreground">
                {fallbackCount} previous edition
                {fallbackCount === 1 ? ' is' : 's are'} shown while today&apos;s
                audio finishes processing.
              </p>
            )}

            {readyItems.map(({ topic, briefing, isFallback }) => (
              <BriefingCard
                key={topic}
                id={briefing!.id}
                title={briefing!.title}
                category={`${topic}${isFallback ? ' · Previous edition' : ''}`}
                duration={briefing!.duration}
                audioUrl={briefing!.audio_url!}
              />
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            No catalogue audio is available yet. Please check again shortly.
          </p>
        )}
      </section>

      {/* Topics */}
      <section className="space-y-5">
        <SectionHeader
          title="Topics"
          action="Customize"
        />

        <div className="grid grid-cols-2 gap-4">
          {topics.map((topic) => (
            <TopicCard
              key={topic}
              title={topic}
            />
          ))}
        </div>
      </section>
    </AppContainer>
  );
}
