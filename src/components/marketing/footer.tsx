import { FREE_CATALOGUE_LANGUAGES } from '@/constants/catalogue';
import { MarketingContainer } from '@/components/layout/marketing-container';

export function Footer() {
    return (
        <footer className="border-t border-white/5 py-12">
            <MarketingContainer>
                <div className="grid gap-10 md:grid-cols-4">
                    <div className="space-y-4">
                        <span className="font-heading text-2xl text-foreground">
                            Roz
                            <span className="text-primary italic">
                                cast
                            </span>
                        </span>

                        <p className="text-sm text-muted-foreground">
                            Your morning news, as a radio show.
                        </p>
                    </div>

                    <div className="space-y-3">
                        <h4 className="text-sm font-medium text-foreground">
                            Product
                        </h4>

                        <div className="space-y-2 text-sm text-muted-foreground">
                            <p>Topics</p>
                            <p>Pricing</p>
                            <p>How it works</p>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <h4 className="text-sm font-medium text-foreground">
                            Languages
                        </h4>

                        <div className="flex flex-wrap gap-2">
                            {FREE_CATALOGUE_LANGUAGES.map(
                                (language) => (
                                    <div
                                        key={language}
                                        className="rounded-full border border-white/5 bg-surface px-3 py-1 text-xs text-muted-foreground"
                                    >
                                        {language}
                                    </div>
                                )
                            )}
                        </div>
                    </div>

                    <div className="space-y-3">
                        <h4 className="text-sm font-medium text-foreground">
                            Status
                        </h4>

                        <p className="text-sm text-muted-foreground">
                            Confidential — pre-launch.
                        </p>
                    </div>
                </div>
            </MarketingContainer>
        </footer>
    );
}