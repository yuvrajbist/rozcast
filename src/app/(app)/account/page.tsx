import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { AppContainer } from '@/components/layout/app-container';
import { DeleteAccountForm } from '@/components/auth/delete-account-form';
import { RegionSelector } from '@/components/auth/region-selector';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/server';
import { getProfile } from '@/features/auth/get-profile';
import { resolveRegionPreference } from '@/lib/region/region-preference';
import { saveRegion } from '@/features/onboarding/save-region';

const GENDER_LABELS: Record<string, string> = {
  male: 'Male', female: 'Female', other: 'Other', prefer_not_to_say: 'Prefer not to say',
};

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const profile = await getProfile();
  const metadata = user.user_metadata;
  const preference = resolveRegionPreference(metadata, await headers(), process.env.VERCEL === '1');
  const { saved } = await searchParams;
  const name = profile.full_name || (typeof metadata.full_name === 'string' ? metadata.full_name : '') || 'Not provided';
  const details = [
    ['Display name', name],
    ['Email', user.email ?? 'Not provided'],
    ['Email verification', user.email_confirmed_at ? 'Verified' : 'Not verified'],
    ['Gender', typeof metadata.gender === 'string' ? GENDER_LABELS[metadata.gender] ?? 'Not provided' : 'Not provided'],
    ['Plan', profile.plan === 'free' ? 'Free' : profile.plan === 'standard' ? 'Standard' : 'Paid'],
    ['Account role', user.app_metadata?.role === 'admin' ? 'Administrator' : 'Member'],
    ['Member since', new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' }).format(new Date(user.created_at))],
  ];
  return <AppContainer className="space-y-8 py-10">
    <div className="space-y-2">
      <h1 className="font-heading text-4xl">Account</h1>
      <p className="text-sm text-muted-foreground">Your profile, listening preferences, and news region.</p>
    </div>
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <section className="space-y-5 rounded-3xl border border-border bg-surface p-6">
        <h2 className="font-heading text-2xl">Your details</h2>
        <dl className="space-y-4">
          {details.map(([label, value]) => <div key={label} className="space-y-1">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="break-words text-sm">{value}</dd>
          </div>)}
        </dl>
      </section>
      <div className="space-y-6">
        <section className="space-y-4 rounded-3xl border border-border bg-surface p-6">
          <h2 className="font-heading text-2xl">Listening preferences</h2>
          <dl className="space-y-4 text-sm">
            <div><dt className="text-xs text-muted-foreground">Language</dt><dd>{profile.preferred_language}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Target duration</dt><dd>{profile.preferred_duration}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Topics</dt><dd>{profile.preferred_topics.join(', ') || 'None selected'}</dd></div>
          </dl>
        </section>
        <section className="space-y-4 rounded-3xl border border-border bg-surface p-6">
          {saved === '1' && <p role="status" className="text-sm text-primary">Region preference saved.</p>}
          <form action={saveRegion} className="space-y-6">
            <RegionSelector {...preference} />
            <Button type="submit">Save region</Button>
          </form>
        </section>
      </div>
    </div>
    <DeleteAccountForm />
  </AppContainer>;
}
