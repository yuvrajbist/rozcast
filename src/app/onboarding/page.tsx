import { completeOnboarding } from '@/features/onboarding/actions';

import { AppContainer } from '@/components/layout/app-container';

import { Button } from '@/components/ui/button';

import { redirect } from 'next/navigation';

import { getProfile } from '@/features/auth/get-profile';
import { headers } from 'next/headers';
import { createClient } from '@/lib/supabase/server';
import { resolveRegionPreference } from '@/lib/region/region-preference';
import { RegionSelector } from '@/components/auth/region-selector';
import {
  DAILY_CATALOGUE_TOPICS,
  FREE_CATALOGUE_DURATION,
  FREE_CATALOGUE_LANGUAGES,
} from '@/constants/catalogue';

const languages = FREE_CATALOGUE_LANGUAGES;
const topics = DAILY_CATALOGUE_TOPICS;

export default async function OnboardingPage() {
	const profile = await getProfile();

	if (profile?.onboarding_completed) {
		redirect('/dashboard');
	}

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const regionPreference = resolveRegionPreference(user?.user_metadata ?? {}, await headers(), process.env.VERCEL === '1');
	
  return (
    <main className="min-h-screen bg-background py-10">
      <AppContainer className="max-w-3xl">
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

          <input
            type="hidden"
            name="duration"
            value={FREE_CATALOGUE_DURATION}
          />

          <RegionSelector {...regionPreference} />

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
