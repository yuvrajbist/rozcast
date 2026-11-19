'use client';

import Link from 'next/link';
import { Play } from 'lucide-react';
import { useAudioStore } from '@/stores/audio-store';
import type { BriefingAudio } from '@/types/audio';

type TopicCardProps = {
  title: string;
  tracks: BriefingAudio[];
  briefingId?: string;
  editionDate?: string;
  isFallback?: boolean;
  status?: 'queued' | 'generating' | 'ready' | 'failed' | null;
};

export function TopicCard({
  title,
  tracks,
  briefingId,
  editionDate,
  isFallback,
  status,
}: TopicCardProps) {
  const playQueue = useAudioStore((state) => state.playQueue);
  const track = tracks.find(({ id }) => id === briefingId);

  return (
    <div className="group rounded-3xl border border-white/5 bg-surface p-5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/20">
      <div className="space-y-4">
        <div className="h-12 w-12 rounded-2xl bg-primary/10" />

        <div>
          <h3 className="text-sm font-medium text-foreground">
            {title}
          </h3>

          <p className="mt-1 text-xs text-muted-foreground">
            {briefingId && !isFallback ? 'Ready to listen'
              : status === 'queued' || status === 'generating' ? 'Today’s audio is being prepared'
              : status === 'failed' ? 'Today’s audio is unavailable'
              : 'No edition available today'}
          </p>
          {briefingId && isFallback && <p className="mt-1 text-xs text-muted-foreground">Listen to the previous edition below.</p>}
          {editionDate && <p className="mt-1 text-xs text-muted-foreground">{editionDate}</p>}
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-primary">
            {track && (
              <Link href={`/player?id=${encodeURIComponent(track.id)}`}
                onNavigate={() => playQueue([track, ...tracks.filter(({ id }) => id !== track.id)])}
                aria-label={`Listen to ${title}`}
                className="inline-flex items-center gap-2">
                <Play className="h-4 w-4" /> Listen
              </Link>
            )}
            <Link
              href={{ pathname: '/briefings', query: { topic: title } }}
              aria-label={`Previous editions for ${title}`}
            >
              Previous editions
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
