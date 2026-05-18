import { AppContainer } from '@/components/layout/app-container';

import { SectionHeader } from '@/components/app/section-header';

import { TopicCard } from '@/components/topics/topic-card';

import { BriefingCard } from '@/components/briefings/briefing-card';

import { getProfile } from '@/features/auth/get-profile';

import { mockBriefings } from '@/constants/mock-briefings';

import { inngest } from '@/inngest/client';

import { GenerateBriefingButton } from '@/components/briefings/generate-briefing-button';


export default async function DashboardPage() {
  const profile = await getProfile();

	const topics: string[] =
		profile.preferred_topics.length > 0
			? profile.preferred_topics
			: ['Technology', 'Business'];

  return (
    <AppContainer className="space-y-10 py-8">
      {/* Greeting */}
      <section className="space-y-3">
        <p className="text-sm text-muted-foreground">
          Wednesday, May 13
        </p>

        <h1 className="font-heading text-5xl leading-none text-foreground">
          Good morning.
        </h1>

        <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
					Your {profile.preferred_duration} personalized{' '}
					{profile.preferred_language} briefing is ready.
        </p>
      </section>

      <GenerateBriefingButton />

      {/* Continue Listening */}
      <section className="space-y-5">
        <SectionHeader
          title="Continue listening"
          action="See all"
        />

        <BriefingCard {...mockBriefings[0]} />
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