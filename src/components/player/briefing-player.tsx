'use client';

import { useEffect } from 'react';
import { Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { BriefingAudio } from '@/types/audio';
import { PLAYBACK_SPEEDS, useAudioStore } from '@/stores/audio-store';

export function BriefingPlayer({ track }: { track: BriefingAudio }) {
  const { currentTrack, setTrack, isPlaying, togglePlay, currentTime, duration,
    setCurrentTime, playbackSpeed, setPlaybackSpeed, error } = useAudioStore();

  useEffect(() => { setTrack(track, false); }, [track, setTrack]);

  const active = currentTrack?.id === track.id;
  const time = active ? currentTime : 0;
  const length = active ? duration : 0;

  return (
    <section className="space-y-6" aria-label="Briefing player">
      <div className="aspect-video rounded-[2rem] bg-gradient-to-br from-primary/20 to-premium/10" />
      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">{track.category}</p>
        <h1 className="font-heading text-4xl">{track.title}</h1>
      </div>
      <div className="space-y-2">
        <input aria-label="Playback position" type="range" min={0} max={length || 1}
          step={1} value={time} disabled={length <= 0}
          onChange={(event) => setCurrentTime(Number(event.target.value))}
          className="w-full accent-primary" />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>{formatTime(time)}</span><span>{formatTime(length)}</span>
        </div>
      </div>
      <div className="flex items-center justify-center gap-8">
        <button aria-label="Rewind 15 seconds" disabled={length <= 0}
          onClick={() => setCurrentTime(time - 15)} className="disabled:opacity-40">
          <SkipBack /><span className="text-xs">15s</span>
        </button>
        <button aria-label={active && isPlaying ? 'Pause briefing' : 'Play briefing'}
          onClick={togglePlay} disabled={!active}
          className="flex h-20 w-20 items-center justify-center rounded-full bg-primary text-black disabled:opacity-40">
          {active && isPlaying ? <Pause /> : <Play />}
        </button>
        <button aria-label="Forward 15 seconds" disabled={length <= 0}
          onClick={() => setCurrentTime(time + 15)} className="disabled:opacity-40">
          <SkipForward /><span className="text-xs">15s</span>
        </button>
      </div>
      <label className="flex items-center justify-center gap-3 text-sm text-muted-foreground">
        Playback speed
        <select
          value={playbackSpeed}
          onChange={(event) => {
            const speed = PLAYBACK_SPEEDS.find((option) => String(option) === event.target.value);
            if (speed !== undefined) setPlaybackSpeed(speed);
          }}
          className="min-h-11 rounded-lg border border-border bg-card px-3 text-foreground"
        >
          {PLAYBACK_SPEEDS.map((speed) => (
            <option key={speed} value={speed}>{speed}×</option>
          ))}
        </select>
      </label>
      {active && error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </section>
  );
}

function formatTime(seconds: number) {
  return `${Math.floor(seconds / 60)}:${Math.floor(seconds % 60).toString().padStart(2, '0')}`;
}
