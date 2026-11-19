import Link from 'next/link';
import { AuthCard } from '@/components/auth/auth-card';
import { AuthHeader } from '@/components/auth/auth-header';
import { SignupForm } from '@/components/auth/signup-form';

export default async function SignupPage({ searchParams }: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return <AuthCard><div className="space-y-8">
    <AuthHeader title="Start listening" description="Create your account. Choose your language and news topics next." />
    {error === 'confirmation_failed' && (
      <p role="alert" className="text-sm text-destructive">
        This confirmation link is invalid or has expired. If you already verified your email, sign in below. Otherwise, sign up again to request a new link.
      </p>
    )}
    <SignupForm />
    <p className="text-center text-sm text-muted-foreground">Already have an account?{' '}
      <Link href="/login" className="text-primary">Sign in</Link>
    </p>
  </div></AuthCard>;
}
