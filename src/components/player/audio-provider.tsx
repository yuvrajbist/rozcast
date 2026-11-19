'use client';

import { useEffect, useEffectEvent } from 'react';
import { useRouter } from 'next/navigation';

import { useAudioStore } from '@/stores/audio-store';

export function AudioProvider({
  children,
  userId,
}: {
  children: React.ReactNode;
  userId: string;
}) {
  const router = useRouter();
  const initializeAudio =
    useAudioStore(
      (state) => state.initializeAudio
    );

  const showQueueEpisode = useEffectEvent((id: string) => {
    if (window.location.pathname === '/player') {
      router.replace(`/player?id=${encodeURIComponent(id)}`, { scroll: false });
    }
  });

  useEffect(() => {
    const audio = new Audio();

    return initializeAudio(audio, userId, (id) => {
      showQueueEpisode(id);
    });
  }, [initializeAudio, userId]);

  return children;
}
