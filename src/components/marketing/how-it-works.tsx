import { MarketingContainer } from '@/components/layout/marketing-container';
import { Heading } from '@/components/ui/heading';
import { Text } from '@/components/ui/text';

const steps = [
  {
    number: '01',
    title: 'Fetch & filter',
    description:
      'GNews pulls and deduplicates the most important stories.',
  },
  {
    number: '02',
    title: 'Write the script',
    description:
      'GPT-4o-mini creates a natural two-voice dialogue.',
  },
  {
    number: '03',
    title: 'Voice it',
    description:
      'ElevenLabs generates studio-quality conversational audio.',
  },
  {
    number: '04',
    title: 'Play instantly',
    description:
      'Audio is cached globally and streamed with low latency.',
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="border-t border-white/5 py-24"
    >
      <MarketingContainer>
        <div className="space-y-14">
          <div className="space-y-4">
            <Heading className="text-4xl">
              How Rozcast works
            </Heading>

            <Text className="max-w-xl text-base">
              Every briefing is generated through a
              fully automated AI pipeline optimized for
              speed, quality, and personalization.
            </Text>
          </div>

          <div className="grid gap-px overflow-hidden rounded-3xl border border-white/5 bg-white/5 md:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => (
              <div
                key={step.number}
                className="bg-background p-8"
              >
                <div className="space-y-6">
                  <span className="font-heading text-6xl text-primary/30">
                    {step.number}
                  </span>

                  <div className="space-y-2">
                    <h3 className="text-lg font-medium text-foreground">
                      {step.title}
                    </h3>

                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {step.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </MarketingContainer>
    </section>
  );
}