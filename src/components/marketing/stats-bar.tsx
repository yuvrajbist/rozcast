import { MarketingContainer } from '@/components/layout/marketing-container';

const stats = [
  '7 Topics',
  '3 Languages',
  '5 AM Delivery',
  '2 AI Voices',
];

export function StatsBar() {
  return (
    <section className="border-y border-white/5 bg-surface/40">
      <MarketingContainer>
        <div className="grid grid-cols-2 gap-6 py-8 md:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat}
              className="text-center text-sm text-muted-foreground"
            >
              {stat}
            </div>
          ))}
        </div>
      </MarketingContainer>
    </section>
  );
}