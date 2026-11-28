'use client';

import { useActionState } from 'react';
import { LogOut } from 'lucide-react';
import { clearOfflineListening } from '@/lib/pwa/offline-listening';
import { signOut } from '@/features/auth/actions';

export function LogoutButton() {
  const [state, action, pending] = useActionState(async () => {
    await clearOfflineListening();
    return signOut();
  }, null);

  return (
    <form action={action} className="flex flex-col items-end gap-2">
      <button type="submit" disabled={pending}
        className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50">
        <LogOut className="h-4 w-4" aria-hidden="true" />
        {pending ? 'Logging out…' : 'Log out'}
      </button>
      {state?.error && <p role="alert" className="text-xs text-destructive">{state.error}</p>}
    </form>
  );
}
