import { requireAdmin } from '@/lib/auth/require-admin';
import { adminClient } from '@/lib/supabase/admin';
import { getIndiaDateKey } from '@/lib/briefings/cache-key';
import { retryEdition } from '@/features/briefings/retry-edition';
import { AppContainer } from '@/components/layout/app-container';

export default async function CatalogueAdminPage() {
  await requireAdmin();
  const today = getIndiaDateKey();
  const { data: editions, error } = await adminClient.from('briefings')
    .select('id, topics, language, status, updated_at, error_message')
    .eq('scope', 'shared').eq('briefing_date', today).order('language');
  if (error) throw error;
  return <AppContainer className="space-y-6 py-10 pb-48">
    <h1 className="font-heading text-3xl">Catalogue operations</h1>
    <p className="text-sm text-muted-foreground">{today} · Refresh this page for the latest status. Retry runs only the selected failed edition.</p>
    {editions.length === 0 && <p>No editions have been queued today.</p>}
    {editions.map((edition) => <section key={edition.id} className="space-y-3 rounded-2xl border border-border p-4">
      <h2 className="font-medium">{edition.topics.join(', ')} · {edition.language}</h2>
      <p className="text-sm">Status: {edition.status}</p>
      <p className="text-xs text-muted-foreground">Updated: {edition.updated_at}</p>
      {edition.error_message && <p className="break-words text-sm text-destructive">{edition.error_message}</p>}
      {edition.status === 'failed' && <form action={retryEdition}>
        <input type="hidden" name="id" value={edition.id} />
        <button className="rounded-full bg-primary px-4 py-2 text-sm text-black">Retry this edition</button>
      </form>}
    </section>)}
  </AppContainer>;
}
