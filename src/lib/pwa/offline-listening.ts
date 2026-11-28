import { getBriefingAudioUrl } from '@/lib/briefings/audio-url';
import type { BriefingAudio } from '@/types/audio';

// The static offline player reads this same key without loading the Next.js app.
const sessionKey = 'rozcast:offline-session';
const savedAudioPath = '/pwa/last-briefing';

type OfflineSession = { userId: string; cacheName: string };

export async function clearOfflineListening() {
  try {
    const session = JSON.parse(localStorage.getItem(sessionKey) ?? 'null') as OfflineSession | null;
    localStorage.removeItem(sessionKey);
    if (session) await caches.delete(session.cacheName);
  } catch {
    // Browser storage can be disabled.
  }
}

export function openOfflineSession(userId: string): string | undefined {
  try {
    const session = JSON.parse(localStorage.getItem(sessionKey) ?? 'null') as OfflineSession | null;
    if (session?.userId === userId) return session.cacheName;
    void clearOfflineListening();
    const cacheName = `rozcast-offline-${crypto.randomUUID()}`;
    localStorage.setItem(sessionKey, JSON.stringify({ userId, cacheName }));
    return cacheName;
  } catch {
    return undefined;
  }
}

export async function saveOfflineBriefing(cacheName: string, track: BriefingAudio, signal: AbortSignal) {
  const cache = await caches.open(cacheName);
  const saved = await cache.match(savedAudioPath);
  if (saved?.headers.get('X-Rozcast-Briefing') === track.id) return;

  const response = await fetch(getBriefingAudioUrl(track.id), { cache: 'no-store', signal });
  const type = response.headers.get('Content-Type');
  if (response.status !== 200 || !type || !/^(audio\/|application\/octet-stream)/i.test(type)) return;

  const audio = await response.blob();
  if (!audio.size || signal.aborted) return;
  const session = JSON.parse(localStorage.getItem(sessionKey) ?? 'null') as OfflineSession | null;
  if (session?.cacheName !== cacheName) return;

  await cache.put(savedAudioPath, new Response(audio, {
    headers: {
      'Content-Type': type,
      'X-Rozcast-Briefing': track.id,
      'X-Rozcast-Title': encodeURIComponent(track.title),
    },
  }));
}
