import { CtaBanner } from '@/components/marketing/cta-banner';
import { Footer } from '@/components/marketing/footer';
import { HeroSection } from '@/components/marketing/hero-section';
import { HowItWorks } from '@/components/marketing/how-it-works';
import { Navbar } from '@/components/marketing/navbar';
import { PricingSection } from '@/components/marketing/pricing-section';
import { StatsBar } from '@/components/marketing/stats-bar';
import { TopicsSection } from '@/components/marketing/topics-section';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background">
      <Navbar />

      <HeroSection />

      <StatsBar />

      <HowItWorks />

      <TopicsSection />

      <PricingSection />

      <CtaBanner />

      <Footer />
    </main>
  );
}