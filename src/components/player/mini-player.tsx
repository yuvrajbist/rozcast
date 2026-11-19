'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import {
  Pause,
  Play,
} from 'lucide-react';

import { useAudioStore } from '@/stores/audio-store';

export function MiniPlayer() {
  const pathname = usePathname();
  const {
    currentTrack,
    isPlaying,
    togglePlay,
    currentTime,
    duration,
    queue,
    queueIndex,
    error,
  } = useAudioStore();

  if (pathname === '/player' || !currentTrack) {
    return null;
  }

  const nextTrack = queue[queueIndex + 1];
  const progress =
    duration > 0
      ? (currentTime / duration) * 100
      : 0;

  return (
    <div className="fixed bottom-20 left-0 right-0 z-40 lg:bottom-4">
      <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8">
        <Link href={`/player?id=${encodeURIComponent(currentTrack.id)}`}>
          <div className="overflow-hidden rounded-3xl border border-white/5 bg-surface shadow-2xl">
            {/* Progress */}
            <div className="h-1 bg-white/5">
              <div
                className="h-full bg-primary"
                style={{
                  width: `${progress}%`,
                }}
              />
            </div>

            <div className="flex items-center gap-4 p-4">
              <div className="h-14 w-14 rounded-2xl bg-card" />

              <div className="min-w-0 flex-1">
                <h3 className="truncate text-sm font-medium text-foreground">
                  {currentTrack.title}
                </h3>

                <p className="text-xs text-muted-foreground">
                  {formatTime(currentTime)} /{' '}
                  {formatTime(duration)}
                </p>
                {nextTrack && (
                  <p className="truncate text-xs text-muted-foreground">
                    Up next: {nextTrack.title}
                  </p>
                )}
                {error && <p role="status" className="text-xs text-destructive">{error}</p>}
              </div>

              <button
                aria-label={isPlaying ? 'Pause briefing' : 'Play briefing'}
                onClick={(event) => {
                  event.preventDefault();

                  togglePlay();
                }}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-primary"
              >
                {isPlaying ? (
                  <Pause
                    className="h-5 w-5 text-black"
                    fill="currentColor"
                  />
                ) : (
                  <Play
                    className="ml-0.5 h-5 w-5 text-black"
                    fill="currentColor"
                  />
                )}
              </button>
            </div>
          </div>
        </Link>
      </div>
    </div>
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
