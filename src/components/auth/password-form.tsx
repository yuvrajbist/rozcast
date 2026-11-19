'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { requestPasswordReset, resetPassword } from '@/features/auth/password-actions';
import type { SignupState } from '@/features/auth/signup-schema';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function PasswordForm({ mode }: { mode: 'request' | 'reset' }) {
  const resetting = mode === 'reset';
  const [state, action, pending] = useActionState<SignupState, FormData>(resetting ? resetPassword : requestPasswordReset, {});
  if (state.success) return <div className="space-y-5">
    <p role="status" className="text-sm text-primary">{state.message}</p>
    <Link href={resetting ? '/dashboard' : '/login'} className="block text-center text-sm text-primary hover:underline">
      {resetting ? 'Continue to briefings' : 'Back to sign in'}
    </Link>
  </div>;

  const fields = resetting ? [
    { name: 'password' as const, label: 'New password', type: 'password', autoComplete: 'new-password' },
    { name: 'confirmPassword' as const, label: 'Confirm new password', type: 'password', autoComplete: 'new-password' },
  ] : [{ name: 'email' as const, label: 'Email', type: 'email', autoComplete: 'email' }];

  return <form action={action} className="space-y-5">
    {fields.map((field) => <div key={field.name} className="space-y-2">
      <label htmlFor={`recovery-${field.name}`} className="text-sm text-foreground">{field.label}</label>
      <Input {...field} id={`recovery-${field.name}`} required disabled={pending}
        minLength={resetting ? 8 : undefined} maxLength={resetting ? 128 : 254}
        aria-invalid={Boolean(state.errors?.[field.name])}
        aria-describedby={state.errors?.[field.name] ? `recovery-${field.name}-error` : field.name === 'password' ? 'recovery-password-help' : undefined}
        className="h-12 rounded-2xl border-white/5 bg-background" />
      {field.name === 'password' && <p id="recovery-password-help" className="text-xs text-muted-foreground">Use at least 8 characters.</p>}
      {state.errors?.[field.name] && <p id={`recovery-${field.name}-error`} className="text-xs text-destructive">{state.errors[field.name]?.[0]}</p>}
    </div>)}
    {state.message && <p role="alert" className="text-sm text-destructive">{state.message}</p>}
    <Button type="submit" disabled={pending} className="h-12 w-full rounded-2xl">
      {pending ? (resetting ? 'Updating password…' : 'Sending link…') : (resetting ? 'Update password' : 'Send reset link')}
    </Button>
    <Link href={resetting ? '/forgot-password' : '/login'} className="block text-center text-sm text-primary hover:underline">
      {resetting ? 'Request a new reset link' : 'Back to sign in'}
    </Link>
  </form>;
}
