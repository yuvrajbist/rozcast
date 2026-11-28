import { CalendarDays, Clock3, Play } from 'lucide-react';
import Link from 'next/link';
import { AppContainer } from '@/components/layout/app-container';
import {
  DAILY_CATALOGUE_TOPICS,
  FREE_CATALOGUE_LANGUAGES,
  isFreeCatalogueLanguage,
  SCHEDULED_CATALOGUE_LANGUAGE,
} from '@/constants/catalogue';
import {
  getPreviousEditions,
  PREVIOUS_EDITION_LIMIT,
} from '@/lib/briefings/get-previous-editions';

const editionDate = new Intl.DateTimeFormat('en-IN', {
  dateStyle: 'medium',
  timeZone: 'Asia/Kolkata',
});

export default async function BriefingsPage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string | string[]; language?: string | string[] }>;
}) {
  const { topic: requestedTopic, language: requestedLanguage } = await searchParams;
  const topic = DAILY_CATALOGUE_TOPICS.find((item) => item === requestedTopic)
    ?? DAILY_CATALOGUE_TOPICS[0];
  const language = typeof requestedLanguage === 'string' && isFreeCatalogueLanguage(requestedLanguage)
    ? requestedLanguage : SCHEDULED_CATALOGUE_LANGUAGE;
  const editions = await getPreviousEditions(topic, language);

  return (
    <AppContainer className="space-y-8 py-8">
      <header className="space-y-2">
        <h1 className="font-heading text-4xl">Previous editions</h1>
        <p className="text-sm text-muted-foreground">
          Browse up to {PREVIOUS_EDITION_LIMIT} past editions per topic in {language}.
        </p>
      </header>

      <nav aria-label="Filter by language" className="flex flex-wrap gap-2">
        {FREE_CATALOGUE_LANGUAGES.map((option) => (
          <Link
            key={option}
            href={{ pathname: '/briefings', query: { topic, language: option } }}
            aria-current={option === language ? 'page' : undefined}
            className="rounded-full border border-border px-4 py-2 text-sm hover:border-primary aria-[current=page]:border-primary aria-[current=page]:bg-primary/10 aria-[current=page]:text-primary"
          >
            {option}
          </Link>
        ))}
      </nav>

      <nav aria-label="Filter by topic" className="flex flex-wrap gap-2">
        {DAILY_CATALOGUE_TOPICS.map((item) => (
          <Link
            key={item}
            href={{ pathname: '/briefings', query: { topic: item, language } }}
            aria-current={item === topic ? 'page' : undefined}
            className="rounded-full border border-border px-4 py-2 text-sm hover:border-primary aria-[current=page]:border-primary aria-[current=page]:bg-primary/10 aria-[current=page]:text-primary"
          >
            {item}
          </Link>
        ))}
      </nav>

      <section aria-labelledby="edition-topic" className="space-y-4">
        <h2 id="edition-topic" className="font-heading text-2xl">{topic}</h2>
        {editions.length === 0 ? (
          <p className="rounded-2xl border border-border p-4 text-sm text-muted-foreground">
            No previous {language} editions are available for this topic yet.
          </p>
        ) : (
          <ul className="space-y-3">
            {editions.map((edition) => (
              <li key={edition.id}>
                <Link
                  href={{ pathname: '/player', query: { id: edition.id } }}
                  className="flex items-center gap-4 rounded-2xl border border-border bg-surface p-4 hover:border-primary"
                >
                  <Play aria-hidden="true" className="h-5 w-5 shrink-0 text-primary" />
                  <div className="min-w-0 space-y-2">
                    <h3 className="break-words font-medium">{edition.title}</h3>
                    <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                      <time
                        dateTime={edition.briefing_date}
                        className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-primary"
                      >
                        <CalendarDays aria-hidden="true" className="size-4 shrink-0" />
                        {editionDate.format(new Date(edition.briefing_date))}
                      </time>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-foreground/20! bg-foreground/5 px-2.5 py-1 text-foreground">
                        <Clock3 aria-hidden="true" className="size-4 shrink-0" />
                        {Math.floor(edition.duration / 60)} min
                      </span>
                    </div>
                    {edition.transcriptPreview && (
                      <p dir="auto" className="break-words text-sm text-muted-foreground">
                        {edition.transcriptPreview}
                      </p>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </AppContainer>
  );
}
