import { publicEnv } from '@/lib/env/public';
import { adminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';

const responseHeaders = { 'Cache-Control': 'private, no-store' };
const legacyPrefix = '/storage/v1/object/public/briefings/';

async function serveAudio(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(id)) {
    return new Response(null, { status: 404, headers: responseHeaders });
  }

  const supabase = await createClient();
  const { data, error } = await supabase.from('briefings')
    .select('audio_url, scope, user_id').eq('id', id).eq('status', 'ready').maybeSingle();
  if (error) return new Response(null, { status: 500, headers: responseHeaders });
  if (!data?.audio_url) return new Response(null, { status: 404, headers: responseHeaders });

  // Also enforce the entitlement while the database migration is rolling out.
  if (data.scope === 'personalized') {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user || user.id !== data.user_id) {
      return new Response(null, { status: 404, headers: responseHeaders });
    }
    const { data: profile } = await supabase.from('profiles').select('plan').eq('id', user.id).single();
    if (profile?.plan !== 'paid') return new Response(null, { status: 404, headers: responseHeaders });
  }

  let path = data.audio_url;
  if (URL.canParse(path)) {
    const url = new URL(path);
    if (url.origin === new URL(publicEnv.NEXT_PUBLIC_SUPABASE_URL).origin &&
        url.pathname.startsWith(legacyPrefix)) {
      path = decodeURIComponent(url.pathname.slice(legacyPrefix.length));
    } else if (url.protocol === 'https:') {
      return new Response(null, { status: 307, headers: { ...responseHeaders, Location: url.href } });
    } else {
      return new Response(null, { status: 404, headers: responseHeaders });
    }
  }

  const { data: signed, error: signingError } = await adminClient.storage
    .from('briefings').createSignedUrl(path, 60);
  if (signingError) return new Response(null, { status: 404, headers: responseHeaders });

  const range = request.headers.get('range');
  const upstream = await fetch(signed.signedUrl, {
    method: request.method,
    headers: range ? { Range: range } : undefined,
    cache: 'no-store',
    signal: request.signal,
  });
  const headers = new Headers(responseHeaders);
  for (const name of ['content-type', 'content-length', 'content-range', 'accept-ranges']) {
    const value = upstream.headers.get(name);
    if (value) headers.set(name, value);
  }
  return new Response(upstream.body, { status: upstream.status, headers });
}

export { serveAudio as GET, serveAudio as HEAD };
