'use client';

import { useActionState, useState } from 'react';
import Link from 'next/link';
import { signIn } from '@/features/auth/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { SignupState } from '@/features/auth/signup-schema';

export function LoginForm() {
  const [values, setValues] = useState({ email: '', password: '' });
  const [state, action, pending] = useActionState<SignupState, FormData>(signIn, {});
  return <form action={action} className="space-y-5">
    {(['email', 'password'] as const).map((name) => <div key={name} className="space-y-2">
      <label htmlFor={`login-${name}`} className="text-sm text-foreground">{name === 'email' ? 'Email' : 'Password'}</label>
      <Input id={`login-${name}`} name={name} type={name} required disabled={pending}
        autoComplete={name === 'email' ? 'email' : 'current-password'}
        value={values[name]} onChange={(event) => setValues((current) => ({ ...current, [name]: event.target.value }))}
        aria-invalid={Boolean(state.errors?.[name])}
        aria-describedby={state.errors?.[name] ? `login-${name}-error` : undefined}
        className="h-12 rounded-2xl border-white/5 bg-background" />
      {state.errors?.[name] && <p id={`login-${name}-error`} className="text-xs text-destructive">{state.errors[name]?.[0]}</p>}
    </div>)}
    <div className="text-right"><Link href="/forgot-password" className="text-sm text-primary hover:underline">Forgot password?</Link></div>
    {state.message && <p role="alert" className="text-sm text-destructive">{state.message}</p>}
    <Button type="submit" disabled={pending} className="h-12 w-full rounded-2xl">{pending ? 'Signing in…' : 'Sign in'}</Button>
  </form>;
}
