import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { MarketingContainer } from '@/components/layout/marketing-container';
import { Heading } from '@/components/ui/heading';
import { Text } from '@/components/ui/text';

export function HeroSection() {
  return (
    <section className="relative overflow-hidden pb-24">
      {/* Glow */}
      <div className="absolute left-1/2 top-1/16 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />

      <MarketingContainer className="relative">
        <div className="space-y-8">

          {/* Heading */}
          <div className='h-[calc(100vh-64px)] flex flex-col items-start justify-center gap-8'>
            {/* Eyebrow */}
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2">
              <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />

              <span className="text-xs text-muted-foreground">
                AI-powered • India&apos;s news briefing
              </span>
            </div>
            
            <div className="space-y-6">
              <Heading className="max-w-2xl text-6xl leading-none md:text-7xl">
                Your morning news,
                <span className="text-primary italic">
                  {' '}
                  as a radio show.
                </span>
              </Heading>

              <Text className="max-w-xl text-base md:text-lg">
                AI-generated daily briefings with two voices,
                your language, and your favorite topics —
                ready every morning at 5 AM.
              </Text>
            </div>

            {/* CTA */}
            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              <Button
                asChild
                size="lg"
                className="h-12 rounded-full px-6 text-sm"
              >
                <Link href="/login">Listen now — it&apos;s free</Link>
              </Button>

              <Button
                asChild
                variant="outline"
                size="lg"
                className="h-12 rounded-full border-border bg-surface px-6"
              >
                <a href="#how-it-works">How it works</a>
              </Button>
            </div>
          </div>

          {/* Mock Player */}
          <div className="pt-12">
            <div className="relative mx-auto w-full max-w-sm overflow-hidden rounded-[2rem] border border-white/10 bg-surface p-6 shadow-2xl">
              <div className="space-y-6">
                {/* Cover */}
                <div className="relative h-44 overflow-hidden rounded-2xl bg-card">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-premium/10" />

                  {/* Waveform */}
                  <div className="absolute bottom-5 left-0 flex w-full items-end justify-center gap-1 px-6">
                    {Array.from({ length: 40 }).map((_, index) => (
                      <div
                      key={index}
                      className="wave-bar w-1 rounded-full bg-primary/80"
                      />
                    ))}
                  </div>
                </div>

                {/* Content */}
                <div className="space-y-3">
                  <div>
                    <h3 className="font-heading text-2xl text-foreground">
                      Morning Briefing
                    </h3>

                    <p className="text-sm text-muted-foreground">
                      Technology • 10 min
                    </p>
                  </div>

                  {/* Progress */}
                  <div className="space-y-2">
                    <div className="h-1 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full w-1/3 rounded-full bg-primary" />
                    </div>

                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>2:14</span>
                      <span>10:00</span>
                    </div>
                  </div>

                  {/* Controls */}
                  <div className="flex items-center justify-center gap-4 pt-2">
                    <div className="h-10 w-10 rounded-full bg-card" />

                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary">
                      <div className="ml-1 h-0 w-0 border-y-[10px] border-l-[16px] border-y-transparent border-l-black" />
                    </div>

                    <div className="h-10 w-10 rounded-full bg-card" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </MarketingContainer>
    </section>
  );
}
