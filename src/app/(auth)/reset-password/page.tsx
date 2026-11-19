import Link from 'next/link';
import { AuthCard } from '@/components/auth/auth-card';
import { AuthHeader } from '@/components/auth/auth-header';
import { PasswordForm } from '@/components/auth/password-form';
import { createClient } from '@/lib/supabase/server';

export default async function ResetPasswordPage({ searchParams }: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const supabase = await createClient();
  const { data, error: sessionError } = await supabase.auth.getUser();
  const invalid = Boolean(error || sessionError || !data.user);
  return <AuthCard><div className="space-y-8">
    <AuthHeader title={invalid ? 'Reset link unavailable' : 'Choose a new password'}
      description={invalid ? 'This link is invalid or has expired. Request a new link and open it in the same browser.' : 'Use a strong password to secure your Rozcast account.'} />
    {invalid ? <Link href="/forgot-password" className="block text-center text-sm text-primary hover:underline">Request a new reset link</Link> : <PasswordForm mode="reset" />}
  </div></AuthCard>;
}
