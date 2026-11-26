'use client';

import { useActionState, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DAILY_CATALOGUE_TOPICS,
  PERSONALIZED_DURATIONS,
  getPersonalizedDuration,
  FREE_CATALOGUE_LANGUAGES,
  isFreeCatalogueLanguage,
  normalizeCatalogueTopics,
} from '@/constants/catalogue';
import { updateAccountDetails } from '@/features/auth/update-account-details';
import type { Database } from '@/types/database';

type Profile = Pick<Database['public']['Tables']['profiles']['Row'],
  'plan' | 'full_name' | 'gender' | 'preferred_language' | 'preferred_topics' | 'preferred_duration'
>;

export function AccountDetailsForm({ profile, saved }: { profile: Profile; saved: boolean }) {
  const [error, action, pending] = useActionState(updateAccountDetails, null);
  const [name, setName] = useState(profile.full_name ?? '');
  const [gender, setGender] = useState(profile.gender ?? '');
  const [language, setLanguage] = useState<string>(
    isFreeCatalogueLanguage(profile.preferred_language) ? profile.preferred_language : 'English',
  );
  const [topics, setTopics] = useState(() => normalizeCatalogueTopics(profile.preferred_topics));

  return (
    <section className="space-y-4 rounded-3xl border border-border bg-surface p-6">
      <h2 className="font-heading text-2xl">Edit account details</h2>
      <form action={action} className="space-y-4">
        <fieldset disabled={pending} className="space-y-4">
          <label className="block space-y-2 text-sm">
            <span>Display name</span>
            <Input name="fullName" autoComplete="name" maxLength={100} value={name}
              onChange={(event) => setName(event.target.value)} />
          </label>
          <label className="block space-y-2 text-sm">
            <span>Gender</span>
            <select name="gender" value={gender} onChange={(event) => setGender(event.target.value)}
              className="block w-full rounded-md border border-border bg-background px-3 py-2">
              <option value="">Not provided</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
              <option value="prefer_not_to_say">Prefer not to say</option>
            </select>
          </label>
          <label className="block space-y-2 text-sm">
            <span>Language</span>
            <select name="language" value={language}
              onChange={(event) => setLanguage(event.target.value)}
              className="block w-full rounded-md border border-border bg-background px-3 py-2">
              {FREE_CATALOGUE_LANGUAGES.map((option) => <option key={option}>{option}</option>)}
            </select>
          </label>
          <fieldset className="space-y-2">
            <legend className="text-sm">Topics <span className="text-muted-foreground">(choose at least one)</span></legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {DAILY_CATALOGUE_TOPICS.map((topic) => (
                <label key={topic} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="topics" value={topic} checked={topics.includes(topic)}
                    onChange={(event) => {
                      const checked = event.target.checked;
                      setTopics((current) => checked ? [...current, topic] : current.filter((item) => item !== topic));
                    }} />
                  {topic}
                </label>
              ))}
            </div>
          </fieldset>
          {profile.plan === 'paid' && (
            <label className="block space-y-2 rounded-xl border border-premium/30! bg-premium/5 p-3 text-sm">
              <span className="font-medium text-premium">Daily briefing length</span>
              <select name="duration" defaultValue={getPersonalizedDuration(profile.preferred_duration)}
                className="block w-full rounded-md border border-premium/30! bg-background px-3 py-2 focus-visible:outline-2 focus-visible:outline-premium">
                {PERSONALIZED_DURATIONS.map((option) => <option key={option}>{option}</option>)}
              </select>
              <span className="block text-muted-foreground">Changes apply to the next scheduled briefing.</span>
            </label>
          )}
        </fieldset>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {saved && !error && !pending && (
          <p role="status" className="text-sm text-primary">Account details saved.</p>
        )}
        <Button type="submit" disabled={pending}>{pending ? 'Saving…' : 'Save account details'}</Button>
      </form>
    </section>
  );
}
