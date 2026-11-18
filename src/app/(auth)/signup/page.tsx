import Link from 'next/link';
import { AuthCard } from '@/components/auth/auth-card';
import { AuthHeader } from '@/components/auth/auth-header';
import { SignupForm } from '@/components/auth/signup-form';

export default function SignupPage() {
  return <AuthCard><div className="space-y-8">
    <AuthHeader title="Start listening" description="Create your account. Choose your language and news topics next." />
    <SignupForm />
    <p className="text-center text-sm text-muted-foreground">Already have an account?{' '}
      <Link href="/login" className="text-primary">Sign in</Link>
    </p>
  </div></AuthCard>;
}
