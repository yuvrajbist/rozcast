import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { MarketingContainer } from '@/components/layout/marketing-container';
import { Heading } from '@/components/ui/heading';

export function CtaBanner() {
  return (
    <section className="pb-24">
      <MarketingContainer>
        <div className="relative overflow-hidden rounded-[2rem] border border-white/5 bg-surface px-8 py-16">
          <div className="absolute left-1/2 top-0 h-72 w-72 -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />

          <div className="relative space-y-8 text-center">
            <Heading className="mx-auto max-w-2xl text-5xl">
              Your commute deserves
              <span className="text-primary italic">
                {' '}
                better news.
              </span>
            </Heading>

            <Button
              asChild
              size="lg"
              className="h-12 rounded-full px-6"
            >
              <Link href="/login">Listen now — it&apos;s free</Link>
            </Button>

            <p className="text-sm text-muted-foreground">
              Sign in or create a free account to start listening.
            </p>
          </div>
        </div>
      </MarketingContainer>
    </section>
  );
}
