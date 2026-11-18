'use client';

import { useActionState, useState } from 'react';
import { signUp } from '@/features/auth/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { SignupState } from '@/features/auth/signup-schema';

export function SignupForm() {
  const [values, setValues] = useState({
    fullName: '', email: '', password: '', confirmPassword: '', gender: '',
  });
  const [state, action, pending] = useActionState<SignupState, FormData>(signUp, {});
  if (state.success) return <p role="status" className="text-sm text-primary">{state.message}</p>;

  const fields = [
    { name: 'fullName', label: 'Display name (optional)', type: 'text', autoComplete: 'name', required: false, maxLength: 100 },
    { name: 'email', label: 'Email', type: 'email', autoComplete: 'email', required: true, maxLength: 254 },
    { name: 'password', label: 'Password', type: 'password', autoComplete: 'new-password', required: true, maxLength: 128 },
    { name: 'confirmPassword', label: 'Re-enter password', type: 'password', autoComplete: 'new-password', required: true, maxLength: 128 },
  ] as const;

  return <form action={action} className="space-y-5">
    {fields.map((field) => <div key={field.name} className="space-y-2">
      <label htmlFor={`signup-${field.name}`} className="text-sm text-foreground">{field.label}</label>
      <Input {...field} id={`signup-${field.name}`} disabled={pending}
        value={values[field.name]}
        onChange={(event) => setValues((current) => ({ ...current, [field.name]: event.target.value }))}
        minLength={field.type === 'password' ? 8 : undefined}
        aria-invalid={Boolean(state.errors?.[field.name])}
        aria-describedby={state.errors?.[field.name] ? `${field.name}-error` : field.name === 'password' ? 'password-help' : undefined}
        className="h-12 rounded-2xl border-white/5 bg-background" />
      {field.name === 'password' && <p id="password-help" className="text-xs text-muted-foreground">Use at least 8 characters.</p>}
      {state.errors?.[field.name] && <p id={`${field.name}-error`} className="text-xs text-destructive">{state.errors[field.name]?.[0]}</p>}
    </div>)}
    <div className="space-y-2">
      <label htmlFor="signup-gender" className="text-sm text-foreground">Gender (optional)</label>
      <select id="signup-gender" name="gender" value={values.gender} disabled={pending}
        onChange={(event) => setValues((current) => ({ ...current, gender: event.target.value }))}
        aria-describedby="gender-help" className="h-12 w-full rounded-2xl border border-border bg-background px-3 text-sm">
        <option value="">Choose or skip</option>
        <option value="male">Male</option>
        <option value="female">Female</option>
        <option value="other">Other</option>
        <option value="prefer_not_to_say">Prefer not to say</option>
      </select>
      <p id="gender-help" className="text-xs text-muted-foreground">Optional profile information. This does not affect which news you receive.</p>
      {state.errors?.gender && <p className="text-xs text-destructive">{state.errors.gender[0]}</p>}
    </div>
    {state.message && <p role="alert" className="text-sm text-destructive">{state.message}</p>}
    <Button type="submit" disabled={pending} className="h-12 w-full rounded-2xl">
      {pending ? 'Creating account…' : 'Create account'}
    </Button>
  </form>;
}
