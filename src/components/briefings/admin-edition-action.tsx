'use client';

import { useActionState } from 'react';
import { generateMissingEdition } from '@/features/briefings/generate-missing-edition';
import { retryEdition } from '@/features/briefings/retry-edition';

export function AdminEditionAction({ cacheKey, briefingId }: { cacheKey: string; briefingId?: string }) {
  const [state, action, pending] = useActionState(async (_previous: { message: string } | null, formData: FormData) => {
    try {
      if (briefingId) await retryEdition(formData);
      else await generateMissingEdition(formData);
      return { message: 'Request processed. Refresh to check the latest status.' };
    } catch (error) {
      return { message: error instanceof Error ? error.message : 'Request failed. Please try again.' };
    }
  }, null);
  return <form action={action} className="space-y-2">
    <input type="hidden" name="cacheKey" value={cacheKey} />
    {briefingId && <input type="hidden" name="id" value={briefingId} />}
    <button disabled={pending} className="rounded-full bg-primary px-4 py-2 text-sm text-black disabled:opacity-50">
      {pending ? 'Queueing…' : briefingId ? 'Retry this edition' : 'Generate this edition'}
    </button>
    {state && <p role="status" className="text-sm text-muted-foreground">{state.message}</p>}
  </form>;
}
