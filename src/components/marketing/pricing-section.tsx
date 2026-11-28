import Link from 'next/link';
import { Check } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { MarketingContainer } from '@/components/layout/marketing-container';
import { Heading } from '@/components/ui/heading';
import { Text } from '@/components/ui/text';

const tiers = [
  {
    name: 'Free',
    price: '₹0',
    features: ['Pregenerated 5-minute news editions by topic', 'English and Hindi audio'],
  },
  {
    name: 'Paid',
    price: '₹999',
    features: [
      'A pregenerated daily briefing based on your selected topics',
      'Choose a 5-, 10-, or 30-minute personalized briefing',
      'Daily Regional News for your selected Indian state or union territory',
    ],
  },
];

export function PricingSection() {
  return (
    <section id="pricing" className="py-24">
      <MarketingContainer>
        <div className="space-y-10">
          <div className="text-center">
            <Heading className="text-4xl">Rozcast plans</Heading>
          </div>
          <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
            {tiers.map(({ name, price, features }) => (
              <div key={name} className={`flex flex-col gap-6 rounded-3xl border bg-surface p-8 ${name === 'Paid' ? 'border-premium/40!' : 'border-border'}`}>
                <h3 className={`text-2xl font-medium ${name === 'Paid' ? 'text-premium' : 'text-foreground'}`}>{name}</h3>
                <p className="font-heading text-4xl text-foreground">
                  {price} <span className="font-sans text-sm text-muted-foreground">/month</span>
                </p>
                <ul className="space-y-4">
                  {name === 'Paid' && (
                    <li className="flex items-start gap-3">
                      <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <Text className="text-sm">Everything in Free</Text>
                    </li>
                  )}
                  {features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3">
                      <Check aria-hidden="true" className={`mt-0.5 h-4 w-4 shrink-0 ${name === 'Paid' ? 'text-premium' : 'text-primary'}`} />
                      <Text className={`text-sm ${name === 'Paid' ? 'text-premium' : ''}`}>{feature}</Text>
                    </li>
                  ))}
                </ul>
                {name === 'Free' && (
                  <Button asChild variant="outline" className="mt-auto h-12 rounded-full">
                    <Link href="/signup">Get started free</Link>
                  </Button>
                )}
              </div>
            ))}
          </div>
        </div>
      </MarketingContainer>
    </section>
  );
}
