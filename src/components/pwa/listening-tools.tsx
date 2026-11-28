'use client';

import { useEffect, useState } from 'react';

import { openOfflineSession, saveOfflineBriefing } from '@/lib/pwa/offline-listening';
import { useAudioStore } from '@/stores/audio-store';

type InstallPrompt = Event & { prompt: () => Promise<{ outcome: 'accepted' | 'dismissed' }> };

export function ListeningTools({ userId }: { userId: string }) {
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [firstListen, setFirstListen] = useState(false);
  const [showManualInstall, setShowManualInstall] = useState(false);

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    const completedKey = `rozcast:completed-listen:${userId}`;
    const standalone = () => matchMedia('(display-mode: standalone)').matches
      || (navigator as Navigator & { standalone?: boolean }).standalone === true;
    const isAppleMobile = /iPhone|iPad|iPod/.test(navigator.userAgent)
      || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

    const offerInstall = () => {
      if (standalone()) return;
      setFirstListen(true);
      setShowManualInstall(isAppleMobile);
    };

    const capturePrompt = (event: Event) => {
      event.preventDefault();
      if (!standalone()) setPrompt(event as InstallPrompt);
    };
    const installed = () => {
      setPrompt(null);
      setShowManualInstall(false);
    };

    let active = true;
    window.addEventListener('beforeinstallprompt', capturePrompt);
    window.addEventListener('appinstalled', installed);
    void navigator.serviceWorker.register('/sw.js').then(() => {
      if (active && localStorage.getItem(completedKey)) offerInstall();
    }).catch(() => {
      // Listening still works when service workers or storage are unavailable.
    });

    const cacheName = openOfflineSession(userId);
    let download: { id: string; controller: AbortController } | undefined;

    const completeListen = () => {
      if (!audio?.ended) return;
      offerInstall();
      try {
        localStorage.setItem(completedKey, '1');
      } catch {
        // The install hint still works for this visit.
      }
    };

    const trackPlayback = (state: ReturnType<typeof useAudioStore.getState>) => {
      const { currentTrack, isPlaying } = state;
      if (!cacheName || !isPlaying || !currentTrack || download?.id === currentTrack.id) return;

      download?.controller.abort();
      const controller = new AbortController();
      download = { id: currentTrack.id, controller };
      void saveOfflineBriefing(cacheName, currentTrack, controller.signal)
        .catch(() => {
          // A failed download leaves the previous offline briefing available.
        })
        .finally(() => {
          if (download?.controller === controller) download = undefined;
        });
    };

    let audio = useAudioStore.getState().audio;
    audio?.addEventListener('ended', completeListen, true);
    trackPlayback(useAudioStore.getState());

    const unsubscribe = useAudioStore.subscribe((state, previous) => {
      if (state.audio !== audio) {
        audio?.removeEventListener('ended', completeListen, true);
        audio = state.audio;
        audio?.addEventListener('ended', completeListen, true);
      }
      if (state.isPlaying !== previous.isPlaying || state.currentTrack !== previous.currentTrack) {
        trackPlayback(state);
      }
    });

    return () => {
      active = false;
      download?.controller.abort();
      unsubscribe();
      audio?.removeEventListener('ended', completeListen, true);
      window.removeEventListener('beforeinstallprompt', capturePrompt);
      window.removeEventListener('appinstalled', installed);
    };
  }, [userId]);

  return (
    <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
      <a className="hover:text-foreground" href="/pwa/offline.html">Offline listening</a>
      {firstListen && prompt && (
        <button className="text-primary" type="button" onClick={() => {
          setPrompt(null);
          void prompt.prompt().catch(() => {});
        }}>
          Install Rozcast
        </button>
      )}
      {firstListen && !prompt && showManualInstall && (
        <details>
          <summary className="cursor-pointer text-primary">Install Rozcast</summary>
          <p>Open Share and choose Add to Home Screen.</p>
        </details>
      )}
    </div>
  );
}
