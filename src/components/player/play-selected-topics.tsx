'use client';

import { ListMusic } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useAudioStore } from '@/stores/audio-store';
import type { BriefingAudio } from '@/types/audio';

export function PlaySelectedTopics({
  tracks,
  selectedCount,
  label = 'Play selected topics',
}: {
  tracks: BriefingAudio[];
  selectedCount: number;
  label?: string;
}) {
  const playQueue = useAudioStore((state) => state.playQueue);

  if (selectedCount === 0) {
    return (
      <Link href="/account" className="inline-block text-sm text-primary">
        Choose topics to listen consecutively
      </Link>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        type="button"
        size="lg"
        disabled={tracks.length === 0}
        onClick={() => playQueue(tracks)}
      >
        <ListMusic aria-hidden="true" />
        {label}
      </Button>
      <p className="text-sm text-muted-foreground">
        {tracks.length === 0
          ? 'No episodes are available for your selected topics yet.'
          : `${tracks.length} of ${selectedCount} selected topics available`}
      </p>
    </div>
  );
}
