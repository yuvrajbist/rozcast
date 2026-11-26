'use client';

import { Clock3, Play } from 'lucide-react';

import { useRouter } from 'next/navigation';

import { useAudioStore } from '@/stores/audio-store';

import { BriefingAudio } from '@/types/audio';

type BriefingCardProps =
  BriefingAudio;

export function BriefingCard({
  id,
  audioUrl,
  title,
  category,
  duration,
}: BriefingCardProps) {
  const router = useRouter();

  const setTrack =
    useAudioStore(
      (state) => state.setTrack
    );

  return (
    <div className="overflow-hidden rounded-[2rem] border border-premium/30! bg-surface">
      {/* Thumbnail */}
      <div className="relative h-40 bg-card">
        <div className="absolute inset-0 bg-gradient-to-br from-premium/20 via-transparent to-premium/10" />

        <button
          onClick={() => {
            setTrack({
              id,
              title,
              category,
              duration,
              audioUrl,
            });

            router.push(`/player?id=${encodeURIComponent(id)}`);
          }}
          aria-label={`Play ${title}`}
          className="absolute bottom-4 right-4 flex h-12 w-12 items-center justify-center rounded-full bg-premium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-premium"
        >
          <Play
            className="ml-0.5 h-5 w-5 text-black"
            fill="currentColor"
          />
        </button>
      </div>

      {/* Content */}
      <div className="space-y-4 p-5">
        <div className="space-y-2">
          <div className="inline-flex rounded-full border border-white/5 bg-background px-3 py-1 text-xs text-muted-foreground">
            {category}
          </div>

          <h3 className="line-clamp-2 text-lg font-medium text-premium">
            {title}
          </h3>
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Clock3 className="h-3.5 w-3.5" />

          <span>{Math.floor(duration / 60)} min</span>
        </div>
      </div>
    </div>
  );
}
