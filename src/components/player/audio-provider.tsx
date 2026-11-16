'use client';

import { useEffect } from 'react';

import { useAudioStore } from '@/stores/audio-store';

export function AudioProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const initializeAudio =
    useAudioStore(
      (state) => state.initializeAudio
    );

  useEffect(() => {
    const audio = new Audio();

    return initializeAudio(audio);
  }, [initializeAudio]);

  return children;
}
