import Link from 'next/link';

import { signIn } from '@/features/auth/actions';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

import { AuthCard } from '@/components/auth/auth-card';
import { AuthHeader } from '@/components/auth/auth-header';

export default function LoginPage() {
  return (
    <AuthCard>
      <div className="space-y-8">
        <AuthHeader
          title="Welcome back"
          description="Continue listening to your personalized daily briefings."
        />

        <form
          action={signIn}
          className="space-y-5"
        >
          <div className="space-y-2">
            <label className="text-sm text-foreground">
              Email
            </label>

            <Input
              type="email"
              name="email"
              placeholder="you@example.com"
              required
              className="h-12 rounded-2xl border-white/5 bg-background"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm text-foreground">
              Password
            </label>

            <Input
              type="password"
              name="password"
              placeholder="••••••••"
              required
              className="h-12 rounded-2xl border-white/5 bg-background"
            />
          </div>

          <Button className="h-12 w-full rounded-2xl">
            Sign in
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground">
          Don&apos;t have an account?{' '}
          <Link
            href="/signup"
            className="text-primary"
          >
            Create one
          </Link>
        </p>
      </div>
    </AuthCard>
  );
}