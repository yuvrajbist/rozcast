import { inngest } from '@/inngest/client';
import { getGenerationProgress } from '@/lib/briefings/generation-progress';
import { createPaidEditionEvent, getPaidEdition, preparePaidEdition } from '@/lib/briefings/paid-edition';
import { getSavedRegion } from '@/lib/region/region-preference';
import { createClient } from '@/lib/supabase/server';

const headers = { 'Cache-Control': 'private, no-store' };

function json(data: unknown, status = 200) {
  return Response.json(data, { status, headers });
}

async function getPaidSession() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { response: json({ error: 'Sign in to generate a briefing.' }, 401) };

  const { data: profile, error } = await supabase.from('profiles')
    .select('id, plan, preferred_topics, preferred_language, preferred_duration').eq('id', user.id).maybeSingle();
  if (error) return { response: json({ error: 'Could not load your briefing preferences.' }, 500) };
  if (profile?.plan !== 'paid') return { response: json({ error: 'A Paid plan is required.' }, 403) };

  return { supabase, user, profile };
}

async function readProgress(supabase: Awaited<ReturnType<typeof createClient>>, userId: string, id: string) {
  const { data, error } = await supabase.from('briefings')
    .select('id, status, metadata, updated_at, audio_url')
    .eq('id', id).eq('user_id', userId).eq('scope', 'personalized').maybeSingle();
  if (error) return json({ error: 'Could not check generation progress.' }, 500);
  if (!data) return json({ error: 'Briefing unavailable.' }, 404);
  return json(getGenerationProgress(data));
}

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get('id');
  if (!id || !/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(id)) {
    return json({ error: 'Invalid briefing.' }, 400);
  }
  const session = await getPaidSession();
  if (session.response) return session.response;
  return readProgress(session.supabase, session.user.id, id);
}

export async function POST(request: Request) {
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') {
    return json({ error: 'Expected a JSON request.' }, 415);
  }
  const body = await request.json().catch(() => null);
  const kind = body?.kind;
  if (kind !== 'personalized' && kind !== 'regional') return json({ error: 'Invalid briefing type.' }, 400);

  const session = await getPaidSession();
  if (session.response) return session.response;
  const { supabase, profile, user } = session;
  const edition = getPaidEdition(kind, profile, new Date(), getSavedRegion(user.user_metadata));
  if (!edition) {
    return json({
      error: kind === 'regional' ? 'Choose a region in Account first.' : 'Choose briefing topics in Account first.',
    }, 422);
  }

  try {
    const { id, event } = await preparePaidEdition(edition);
    if (event) await inngest.send(createPaidEditionEvent(event));
    return readProgress(supabase, user.id, id);
  } catch (error) {
    console.error('Paid briefing generation could not be queued', error);
    return json({ error: 'Could not start generation. Please try again.' }, 503);
  }
}
