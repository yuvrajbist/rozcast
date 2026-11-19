import Link from 'next/link';
import { AppContainer } from '@/components/layout/app-container';
import { BriefingPlayer } from '@/components/player/briefing-player';
import { ROZCAST_VOICES } from '@/constants/voices';
import { parseDialogue } from '@/lib/audio/parse-dialogue';
import { createClient } from '@/lib/supabase/server';

export default async function PlayerPage({ searchParams }: {
  searchParams: Promise<{ id?: string | string[] }>;
}) {
  const { id } = await searchParams;
  if (typeof id !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    return <Unavailable />;
  }

  const supabase = await createClient();
  const { data: briefing, error } = await supabase.from('briefings').select('*')
    .eq('id', id).eq('status', 'ready').maybeSingle();
  if (error) throw error;
  if (!briefing?.audio_url) return <Unavailable />;

  const { data: articles, error: articlesError } = await supabase.from('articles')
    .select('id, title, source, url, summary').eq('briefing_id', id)
    .order('sort_order');
  if (articlesError) throw articlesError;

  return (
    <AppContainer className="space-y-8 py-10 pb-48">
      <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-12">
        <div className="min-w-0 space-y-6 lg:sticky lg:top-8">
          <BriefingPlayer track={{ id: briefing.id, title: briefing.title,
            category: `${briefing.topics.join(' · ')} · ${briefing.language}`,
            duration: briefing.duration, audioUrl: briefing.audio_url }} />
          <p className="text-sm text-muted-foreground">Edition: {briefing.briefing_date} · AI-generated briefing</p>
          {briefing.summary && <p className="text-sm">{briefing.summary}</p>}
        </div>
        <div className="min-w-0 space-y-8">
          <BriefingTranscript key={briefing.id} script={briefing.script} />
          <section className="space-y-4 break-words" aria-label="Source articles">
            <h2 className="font-heading text-2xl">In this briefing</h2>
            {articles.length === 0 && <p className="text-sm text-muted-foreground">No source articles available.</p>}
            {articles.map((article) => (
              <article key={article.id} className="space-y-2 rounded-2xl border border-border p-4">
                <h3 className="font-medium">{article.title}</h3>
                {article.source && <p className="text-xs text-muted-foreground">{article.source}</p>}
                {article.summary && <p className="text-sm text-muted-foreground">{article.summary}</p>}
                {article.url && /^https?:\/\//i.test(article.url) && (
                  <a href={article.url} target="_blank" rel="noopener noreferrer" className="text-sm text-primary">Read source article</a>
                )}
              </article>
            ))}
          </section>
        </div>
      </div>
      <Link href="/dashboard" className="text-sm text-primary">Back to dashboard</Link>
    </AppContainer>
  );
}

function BriefingTranscript({ script }: { script: string | null }) {
  const text = script?.trim();
  let dialogue: ReturnType<typeof parseDialogue> | undefined;

  if (text) {
    try {
      dialogue = parseDialogue(text);
    } catch {
      // Older scripts may use a different dialogue format.
    }
  }

  return (
    <details className="rounded-2xl border border-border">
      <summary className="cursor-pointer rounded-2xl px-4 py-3 font-heading text-xl focus-visible:outline-2 focus-visible:outline-primary">
        Transcript
      </summary>
      <div className="break-words px-4 pb-4 text-sm leading-relaxed" dir="auto">
        {dialogue ? (
          <div className="space-y-4">
            {dialogue.map(({ text, voiceId }, index) => {
              const speaker = voiceId === ROZCAST_VOICES.alex.voiceId
                ? ROZCAST_VOICES.alex.name
                : ROZCAST_VOICES.maya.name;
              return (
                <p key={index}>
                  <strong className="block font-semibold">{speaker}</strong>
                  <span dir="auto">{text}</span>
                </p>
              );
            })}
          </div>
        ) : text ? (
          <p className="whitespace-pre-wrap">{text}</p>
        ) : (
          <p className="text-muted-foreground">No transcript is available for this briefing.</p>
        )}
      </div>
    </details>
  );
}

function Unavailable() {
  return <AppContainer className="space-y-4 py-10">
    <h1 className="font-heading text-3xl">Briefing unavailable</h1>
    <p className="text-sm text-muted-foreground">Choose an available edition from your dashboard to start listening.</p>
    <Link href="/dashboard" className="text-primary">Go to dashboard</Link>
  </AppContainer>;
}
