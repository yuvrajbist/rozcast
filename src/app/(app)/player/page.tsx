'use client';

import {
  Pause,
  Play,
  SkipBack,
  SkipForward,
} from 'lucide-react';

import { AppContainer } from '@/components/layout/app-container';

import { useAudioStore } from '@/stores/audio-store';

export default function PlayerPage() {
  const {
    currentTrack,
    isPlaying,
    togglePlay,
    currentTime,
    duration,
  } = useAudioStore();

  if (!currentTrack) {
    return (
      <AppContainer className="py-10">
        <div className="text-white">
          No briefing selected.
        </div>
      </AppContainer>
    );
  }

  const progress =
    duration > 0
      ? (currentTime / duration) * 100
      : 0;

  return (
    <AppContainer className="flex min-h-screen flex-col justify-between py-10">
      <div className="space-y-10">
        {/* Artwork */}
        <div className="relative overflow-hidden rounded-[2.5rem] bg-surface">
          <div className="aspect-square bg-gradient-to-br from-primary/20 via-transparent to-premium/10" />

          {/* Animated waveform */}
          <div className="absolute bottom-10 left-0 flex w-full items-end justify-center gap-1 px-8">
            {Array.from({
              length: 50,
            }).map((_, index) => (
              <div
                key={index}
                className="wave-bar w-1 rounded-full bg-primary/80"
              />
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="space-y-3 text-center">
          <div className="inline-flex rounded-full border border-white/5 bg-surface px-3 py-1 text-xs text-muted-foreground">
            {currentTrack.category}
          </div>

          <h1 className="font-heading text-4xl text-foreground">
            {currentTrack.title}
          </h1>

          <p className="text-sm text-muted-foreground">
            AI-generated morning briefing
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="space-y-8">
        {/* Progress */}
        <div className="space-y-3">
          <div className="h-1 overflow-hidden rounded-full bg-white/5">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{
                width: `${progress}%`,
              }}
            />
          </div>

          <div className="flex justify-between text-xs text-muted-foreground">
            <span>
              {formatTime(currentTime)}
            </span>

            <span>
              {formatTime(duration)}
            </span>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-center gap-8">
          <button className="text-muted-foreground">
            <SkipBack className="h-7 w-7" />
          </button>

          <button
            onClick={togglePlay}
            className="flex h-20 w-20 items-center justify-center rounded-full bg-primary"
          >
            {isPlaying ? (
              <Pause
                className="h-8 w-8 text-black"
                fill="currentColor"
              />
            ) : (
              <Play
                className="ml-1 h-8 w-8 text-black"
                fill="currentColor"
              />
            )}
          </button>

          <button className="text-muted-foreground">
            <SkipForward className="h-7 w-7" />
          </button>
        </div>
      </div>
    </AppContainer>
  );
}

function formatTime(
  seconds: number
) {
  if (!seconds) return '0:00';

  const mins = Math.floor(
    seconds / 60
  );

  const secs = Math.floor(
    seconds % 60
  );

  return `${mins}:${secs
    .toString()
    .padStart(2, '0')}`;
}