import { completeOnboarding } from '@/features/onboarding/actions';

import { AppContainer } from '@/components/layout/app-container';

import { Button } from '@/components/ui/button';

import { redirect } from 'next/navigation';

import { getProfile } from '@/features/auth/get-profile';

const languages = [
  'English',
  'Hindi',
  'Hinglish',
];

const durations = [
  '5 min',
  '10 min',
  '30 min',
];

const topics = [
  'India',
  'Business',
  'Technology',
  'Sports',
  'World',
  'Entertainment',
  'Science',
];

export default async function OnboardingPage() {
	const profile = await getProfile();

	if (profile?.onboarding_completed) {
		redirect('/dashboard');
	}
	
  return (
    <main className="min-h-screen bg-background py-10">
      <AppContainer>
        <form
          action={completeOnboarding}
          className="space-y-10"
        >
          {/* Header */}
          <div className="space-y-3">
            <div className="inline-flex rounded-full border border-border bg-surface px-4 py-2 text-xs text-muted-foreground">
              Rozcast onboarding
            </div>

            <h1 className="font-heading text-5xl leading-none text-foreground">
              Personalize your daily briefing.
            </h1>

            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              Choose your language, preferred
              duration, and topics to build your
              morning experience.
            </p>
          </div>

          {/* Language */}
          <section className="space-y-5">
            <h2 className="text-lg font-medium text-foreground">
              Language
            </h2>

            <div className="grid gap-3">
              {languages.map((language) => (
                <label
                  key={language}
                  className="flex cursor-pointer items-center justify-between rounded-3xl border border-white/5 bg-surface p-5"
                >
                  <span className="text-sm text-foreground">
                    {language}
                  </span>

                  <input
                    type="radio"
                    name="language"
                    value={language}
                    defaultChecked={
                      language === 'English'
                    }
                  />
                </label>
              ))}
            </div>
          </section>

          {/* Duration */}
          <section className="space-y-5">
            <h2 className="text-lg font-medium text-foreground">
              Preferred duration
            </h2>

            <div className="grid grid-cols-3 gap-3">
              {durations.map((duration) => (
                <label
                  key={duration}
                  className="flex cursor-pointer items-center justify-center rounded-3xl border border-white/5 bg-surface p-5"
                >
                  <input
                    type="radio"
                    name="duration"
                    value={duration}
                    defaultChecked={
                      duration === '10 min'
                    }
                      className="mr-2"
                  />

                  <span className="text-sm text-foreground">
                    {duration}
                  </span>
                </label>
              ))}
            </div>
          </section>

          {/* Topics */}
          <section className="space-y-5">
            <h2 className="text-lg font-medium text-foreground">
              Topics you care about
            </h2>

            <div className="grid grid-cols-2 gap-3">
              {topics.map((topic) => (
                <label
                  key={topic}
                  className="flex cursor-pointer items-center gap-3 rounded-3xl border border-white/5 bg-surface p-5"
                >
                  <input
                    type="checkbox"
                    name="topics"
                    value={topic}
                  />

                  <span className="text-sm text-foreground">
                    {topic}
                  </span>
                </label>
              ))}
            </div>
          </section>

          <Button className="h-14 w-full rounded-3xl text-base">
            Complete onboarding
          </Button>
        </form>
      </AppContainer>
    </main>
  );
}