import { Button } from '@/components/ui/button';
import { MarketingContainer } from '@/components/layout/marketing-container';

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/5 bg-black/20 backdrop-blur-xl">
      <MarketingContainer>
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center">
            <span className="font-heading text-2xl tracking-tight text-foreground">
              Roz
              <span className="text-primary italic">cast</span>
            </span>
          </div>

          <nav className="hidden items-center gap-8 md:flex">
            <a
              href="#how-it-works"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              How it works
            </a>

            <a
              href="#topics"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Topics
            </a>

            <a
              href="#pricing"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Pricing
            </a>
          </nav>

          <Button className="rounded-full px-5">
            Start free
          </Button>
        </div>
      </MarketingContainer>
    </header>
  );
}