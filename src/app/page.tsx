import { Button } from '@/components/ui/button';
import { Container } from '@/components/layout/container';
import { Heading } from '@/components/ui/heading';
import { Text } from '@/components/ui/text';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background">
      <Container className="flex min-h-screen flex-col justify-center py-20">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2">
            <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />

            <span className="text-xs text-muted-foreground">
              AI-powered • India&apos;s news briefing
            </span>
          </div>

          <Heading className="max-w-xs text-5xl">
            Your morning news,
            <span className="text-primary italic"> as a podcast.</span>
          </Heading>

          <Text className="max-w-md text-base">
            AI-generated daily briefings with two voices, your
            language, and your favorite topics.
          </Text>

          <div className="flex items-center gap-3 pt-4">
            <Button
              size="lg"
              className="h-12 rounded-full px-6 text-sm font-medium"
            >
              Start listening
            </Button>

            <Button
              variant="outline"
              size="lg"
              className="h-12 rounded-full border-border bg-surface px-6"
            >
              How it works
            </Button>
          </div>
        </div>
      </Container>
    </main>
  );
}