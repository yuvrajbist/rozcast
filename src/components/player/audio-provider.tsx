'use client';

import { useEffect } from 'react';

import { useAudioStore } from '@/stores/audio-store';

export function AudioProvider({
  children,
  userId,
}: {
  children: React.ReactNode;
  userId: string;
}) {
  const initializeAudio =
    useAudioStore(
      (state) => state.initializeAudio
    );

  useEffect(() => {
    const audio = new Audio();

    return initializeAudio(audio, userId);
  }, [initializeAudio, userId]);

  return children;
}
