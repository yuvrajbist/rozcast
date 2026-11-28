'use client';

import { useActionState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { clearOfflineListening } from '@/lib/pwa/offline-listening';
import { deleteAccount } from '@/features/auth/delete-account';

export function DeleteAccountForm() {
  const [error, action, pending] = useActionState(async (previous: string | null, formData: FormData) => {
    if (formData.get('confirmation') === 'DELETE') await clearOfflineListening();
    return deleteAccount(previous, formData);
  }, null);

  return (
    <details className="space-y-4 rounded-3xl border border-border bg-surface p-6">
      <summary className="cursor-pointer font-heading text-2xl">Delete account</summary>
      <p className="text-sm text-muted-foreground">
        This permanently deletes your account, profile, and listening preferences.
      </p>
      <form action={action} className="space-y-3">
        <label htmlFor="delete-confirmation" className="block text-sm">Type DELETE to confirm</label>
        <Input id="delete-confirmation" name="confirmation" required pattern="DELETE" autoComplete="off" disabled={pending} />
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <Button type="submit" variant="destructive" disabled={pending}>
          {pending ? 'Deleting account…' : 'Permanently delete my account'}
        </Button>
      </form>
    </details>
  );
}
