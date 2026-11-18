import { requireAdmin } from '@/lib/auth/require-admin';
import { adminClient } from '@/lib/supabase/admin';
import { getIndiaDateKey } from '@/lib/briefings/cache-key';
import { getExpectedCatalogue } from '@/lib/briefings/expected-catalogue';
import { AdminEditionAction } from '@/components/briefings/admin-edition-action';
import Link from 'next/link';
import { AppContainer } from '@/components/layout/app-container';

export default async function CatalogueAdminPage() {
  await requireAdmin();
  const now = new Date();
  const today = getIndiaDateKey(now);
  const expected = getExpectedCatalogue(now);
  const { data: editions, error } = await adminClient.from('briefings')
    .select('id, cache_key, topics, language, status, updated_at, error_message, audio_url')
    .eq('scope', 'shared').eq('briefing_date', today).order('language');
  if (error) throw error;
  return <AppContainer className="space-y-6 py-10 pb-48">
    <h1 className="font-heading text-3xl">Catalogue operations</h1>
    <p className="text-sm text-muted-foreground">{today} · Refresh this page for the latest status. Retry runs only the selected failed edition.</p>
    <p className="text-sm text-muted-foreground">14 expected editions · 7 topics × 2 languages. Generating an edition uses news, AI, and voice credits.</p>
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
    {expected.map(({ topic, language, identity }) => {
      const edition = editions.find((item) => item.cache_key === identity.cacheKey);
      return <section key={identity.cacheKey} className="space-y-3 rounded-2xl border border-border p-4">
        <h2 className="font-medium">{topic} · {language}</h2>
        <p className="text-sm">Status: {edition?.status ?? 'Not queued'}</p>
        {edition && <p className="text-xs text-muted-foreground">Updated: {edition.updated_at}</p>}
        {edition?.error_message && <p className="break-words text-sm text-destructive">{edition.error_message}</p>}
        {(!edition || edition.status === 'failed') && <AdminEditionAction cacheKey={identity.cacheKey} briefingId={edition?.id} />}
        {edition?.status === 'ready' && edition.audio_url && <Link className="text-sm text-primary" href={`/player?id=${edition.id}`}>Listen to this edition</Link>}
      </section>;
    })}
    </div>
  </AppContainer>;
}
