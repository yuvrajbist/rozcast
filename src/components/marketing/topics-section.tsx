import { MarketingContainer } from '@/components/layout/marketing-container';
import { Heading } from '@/components/ui/heading';
import { Text } from '@/components/ui/text';

const topics = [
  'India',
  'Business',
  'Technology',
  'Sports',
  'World',
  'Entertainment',
  'Science',
];

export function TopicsSection() {
  return (
    <section
      id="topics"
      className="py-24"
    >
      <MarketingContainer>
        <div className="space-y-12">
          <div className="space-y-4">
            <Heading className="text-4xl">
              Topics that matter to you
            </Heading>

            <Text className="max-w-lg text-base">
              Curated daily briefings across India,
              business, technology, sports, world affairs,
              entertainment, and science.
            </Text>
          </div>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            {topics.map((topic) => (
              <div
                key={topic}
                className="group rounded-3xl border border-white/5 bg-surface p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/20"
              >
                <div className="space-y-3">
                  <div className="h-10 w-10 rounded-2xl bg-primary/10" />

                  <h3 className="font-medium text-foreground">
                    {topic}
                  </h3>

                  <p className="text-sm text-muted-foreground">
                    Daily AI-generated coverage
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </MarketingContainer>
    </section>
  );
}