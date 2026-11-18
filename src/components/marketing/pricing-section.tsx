import { Check } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { MarketingContainer } from '@/components/layout/marketing-container';
import { Heading } from '@/components/ui/heading';
import { Text } from '@/components/ui/text';

const tiers = [
  {
    name: 'Free',
    price: '₹0',
    description: 'Perfect for trying Rozcast.',
    features: [
      '5 min briefings',
      'English only',
      'Banner ads',
      'Sponsor pre-roll',
    ],
    highlighted: false,
  },
  {
    name: 'Standard',
    price: '₹299',
    description: 'The best daily news experience.',
    features: [
      '5 + 10 min briefings',
      'English + Hindi',
      'No banner ads',
      'Passive personalization',
    ],
    highlighted: true,
  },
  {
    name: 'Paid',
    price: '₹999',
    description: 'Custom-generated daily briefings.',
    features: [
      'All briefing lengths',
      'Hinglish support',
      'No ads',
      'Active curation',
      'Custom 5 AM generation',
    ],
    premium: true,
  },
];

export function PricingSection() {
  return (
    <section
      id="pricing"
      className="py-24"
    >
      <MarketingContainer>
        <div className="space-y-14">
          <div className="space-y-4 text-center">
            <Heading className="text-4xl">
              Pricing built for every listener
            </Heading>

            <Text className="mx-auto max-w-xl text-base">
              Start free, upgrade when you want deeper
              personalization and longer briefings.
            </Text>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {tiers.map((tier) => (
              <div
                key={tier.name}
                className={[
                  'rounded-3xl border bg-surface p-8',
                  tier.highlighted
                    ? 'border-primary'
                    : tier.premium
                      ? 'border-premium'
                      : 'border-white/5',
                ].join(' ')}
              >
                <div className="flex h-full flex-col">
                  <div className="space-y-4">
                    {tier.highlighted && (
                      <div className="inline-flex rounded-full bg-primary px-3 py-1 text-xs font-medium text-black">
                        Most Popular
                      </div>
                    )}

                    <div>
                      <h3 className="text-2xl font-medium text-foreground">
                        {tier.name}
                      </h3>

                      <div className="mt-3 flex items-end gap-1">
                        <span
                          className={[
                            'font-heading text-5xl',
                            tier.premium
                              ? 'text-premium'
                              : 'text-foreground',
                          ].join(' ')}
                        >
                          {tier.price}
                        </span>

                        <span className="pb-1 text-sm text-muted-foreground">
                          /month
                        </span>
                      </div>
                    </div>

                    <Text>{tier.description}</Text>
                  </div>

                  <div className="mt-8 space-y-4">
                    {tier.features.map((feature) => (
                      <div
                        key={feature}
                        className="flex items-center gap-3"
                      >
                        <Check
                          className={[
                            'h-4 w-4',
                            tier.premium
                              ? 'text-premium'
                              : 'text-primary',
                          ].join(' ')}
                        />

                        <span className="text-sm text-foreground">
                          {feature}
                        </span>
                      </div>
                    ))}
                  </div>

                  <Button
                    asChild
                    className={[
                      'mt-10 h-12 rounded-full',
                      tier.premium
                        ? 'bg-premium text-black hover:bg-premium/90'
                        : '',
                    ].join(' ')}
                    variant={
                      tier.name === 'Free'
                        ? 'outline'
                        : 'default'
                    }
                  >
                    <Link href="/login">{tier.name === 'Free'
                      ? 'Get started free'
                      : tier.name === 'Standard'
                        ? 'Start Standard'
                        : 'Go Paid'}</Link>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </MarketingContainer>
    </section>
  );
}
import Link from 'next/link';
