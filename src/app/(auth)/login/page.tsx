import Link from 'next/link';
import { LoginForm } from '@/components/auth/login-form';
import { AuthCard } from '@/components/auth/auth-card';
import { AuthHeader } from '@/components/auth/auth-header';

export default function LoginPage() {
  return <AuthCard><div className="space-y-8">
    <AuthHeader title="Welcome back" description="Continue listening to your personalized daily briefings." />
    <LoginForm />
    <p className="text-center text-sm text-muted-foreground">Don&apos;t have an account?{' '}
      <Link href="/signup" className="text-primary">Create one</Link>
    </p>
  </div></AuthCard>;
}
