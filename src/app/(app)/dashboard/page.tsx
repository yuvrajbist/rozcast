import { AppContainer } from '@/components/layout/app-container';

import { SectionHeader } from '@/components/app/section-header';

import { TopicCard } from '@/components/topics/topic-card';

import { BriefingCard } from '@/components/briefings/briefing-card';

const topics = [
  'India',
  'Technology',
  'Business',
  'Sports',
];

export default function DashboardPage() {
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
          Your personalized AI-generated morning
          briefing is ready.
        </p>
      </section>

      {/* Continue Listening */}
      <section className="space-y-5">
        <SectionHeader
          title="Continue listening"
          action="See all"
        />

        <BriefingCard
          title="Apple's new AI strategy and OpenAI competition"
          category="Technology"
          duration="10 min"
        />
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