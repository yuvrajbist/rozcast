import Link from 'next/link';
import { LoginForm } from '@/components/auth/login-form';
import { AuthCard } from '@/components/auth/auth-card';
import { AuthHeader } from '@/components/auth/auth-header';

export default async function LoginPage({ searchParams }: {
  searchParams: Promise<{ deleted?: string }>;
}) {
  const { deleted } = await searchParams;
  return <AuthCard><div className="space-y-8">
    <AuthHeader title="Welcome back" description="Continue listening to your personalized daily briefings." />
    {deleted === '1' && <p role="status" className="text-sm text-primary">Your account was deleted.</p>}
    <LoginForm />
    <p className="text-center text-sm text-muted-foreground">Don&apos;t have an account?{' '}
      <Link href="/signup" className="text-primary">Create one</Link>
    </p>
  </div></AuthCard>;
}
