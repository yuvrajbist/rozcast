import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { AppContainer } from '@/components/layout/app-container';
import { AccountDetailsForm } from '@/components/auth/account-details-form';
import { DeleteAccountForm } from '@/components/auth/delete-account-form';
import { RegionSelector } from '@/components/auth/region-selector';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/server';
import { getProfile } from '@/features/auth/get-profile';
import { resolveRegionPreference } from '@/lib/region/region-preference';
import { saveRegion } from '@/features/onboarding/save-region';

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const profile = await getProfile();
  const metadata = user.user_metadata;
  const preference = resolveRegionPreference(metadata, await headers(), process.env.VERCEL === '1');
  const { saved } = await searchParams;
  const accountDetails = {
    plan: profile.plan,
    full_name: profile.full_name,
    gender: profile.gender,
    preferred_language: profile.preferred_language,
    preferred_topics: profile.preferred_topics,
    preferred_duration: profile.preferred_duration,
  };
  const details = [
    ['Email', user.email ?? 'Not provided'],
    ['Email verification', user.email_confirmed_at ? 'Verified' : 'Not verified'],
    ['Plan', profile.plan === 'paid' ? 'Paid' : 'Free'],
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
            <dd className={label === 'Plan' && profile.plan === 'paid' ? 'break-words text-sm font-semibold text-premium' : 'break-words text-sm'}>{value}</dd>
          </div>)}
        </dl>
      </section>
      <div className="space-y-6">
        <AccountDetailsForm
          key={JSON.stringify(accountDetails)}
          profile={accountDetails}
          saved={saved === 'details'}
        />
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
