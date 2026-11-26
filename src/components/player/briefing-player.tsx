'use client';

import { useEffect } from 'react';
import { ChevronDown, Pause, Play, RotateCcw, RotateCw, SkipBack, SkipForward } from 'lucide-react';
import { BriefingAudio } from '@/types/audio';
import { PLAYBACK_SPEEDS, useAudioStore } from '@/stores/audio-store';

export function BriefingPlayer({ track, personalized = false }: { track: BriefingAudio; personalized?: boolean }) {
  const { currentTrack, setTrack, isPlaying, togglePlay, currentTime, duration,
    setCurrentTime, playbackSpeed, setPlaybackSpeed, error,
    queue, queueIndex, skipTopic, jumpToTopic } = useAudioStore();

  useEffect(() => { setTrack(track, false); }, [track, setTrack]);

  const active = currentTrack?.id === track.id;
  const time = active ? currentTime : 0;
  const length = active ? duration : 0;

  return (
    <section className="space-y-4 rounded-3xl border border-border bg-surface p-4 sm:p-6" aria-label="Briefing player">
      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">{track.category}</p>
        <h1 className={`font-heading text-2xl sm:text-3xl ${personalized ? 'text-premium' : ''}`}>{track.title}</h1>
      </div>
      <div className="space-y-2">
        <input aria-label="Playback position" type="range" min={0} max={length || 1}
          step={1} value={time} disabled={length <= 0}
          onChange={(event) => setCurrentTime(Number(event.target.value))}
          className={`w-full ${personalized ? 'accent-premium' : 'accent-primary'}`} />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>{formatTime(time)}</span><span>{formatTime(length)}</span>
        </div>
      </div>
      <div className="flex items-center justify-center gap-2 sm:gap-5">
        <button type="button" aria-label="Previous topic" title="Previous topic"
          disabled={!active || queueIndex <= 0}
          onClick={() => skipTopic(-1)} className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-muted disabled:opacity-40">
          <SkipBack aria-hidden="true" />
        </button>
        <button aria-label="Rewind 15 seconds" disabled={length <= 0}
          onClick={() => setCurrentTime(time - 15)} className="grid size-11 shrink-0 place-content-center justify-items-center disabled:opacity-40">
          <RotateCcw aria-hidden="true" className="size-5" /><span className="text-xs">15s</span>
        </button>
        <button aria-label={active && isPlaying ? 'Pause briefing' : 'Play briefing'}
          onClick={togglePlay} disabled={!active}
          className={`grid size-16 shrink-0 place-items-center rounded-full text-black disabled:opacity-40 sm:size-[4.5rem] ${personalized ? 'bg-premium' : 'bg-primary'}`}>
          {active && isPlaying ? <Pause /> : <Play />}
        </button>
        <button aria-label="Forward 15 seconds" disabled={length <= 0}
          onClick={() => setCurrentTime(time + 15)} className="grid size-11 shrink-0 place-content-center justify-items-center disabled:opacity-40">
          <RotateCw aria-hidden="true" className="size-5" /><span className="text-xs">15s</span>
        </button>
        <button type="button" aria-label="Next topic" title="Next topic"
          disabled={!active || queueIndex >= queue.length - 1}
          onClick={() => skipTopic(1)} className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-muted disabled:opacity-40">
          <SkipForward aria-hidden="true" />
        </button>
      </div>
      <label className="flex items-center justify-center gap-3 text-sm text-muted-foreground">
        Playback speed
        <span className="relative inline-flex">
          <select
            value={playbackSpeed}
            onChange={(event) => {
              const speed = PLAYBACK_SPEEDS.find((option) => String(option) === event.target.value);
              if (speed !== undefined) setPlaybackSpeed(speed);
            }}
            className="min-h-11 appearance-none rounded-lg border border-border bg-card pl-3 pr-8 text-foreground"
          >
            {PLAYBACK_SPEEDS.map((speed) => (
              <option key={speed} value={speed}>{speed}×</option>
            ))}
          </select>
          <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 size-3.5 -translate-y-1/2" />
        </span>
      </label>
      {active && error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {queue.length > 0 && (
        <details open className="border-t border-border pt-2">
          <summary className="cursor-pointer py-2 text-sm font-medium">
            Topic queue · {queueIndex + 1} of {queue.length}
          </summary>
          <ol className="max-h-[min(12rem,25dvh)] divide-y divide-border overflow-y-auto">
            {queue.map((episode, index) => (
              <li key={episode.id}>
                <button type="button" aria-current={index === queueIndex ? 'true' : undefined}
                  onClick={() => jumpToTopic(index)}
                  className="flex w-full items-center justify-between gap-3 rounded-lg px-2 py-2 text-left hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary">
                  <span className="min-w-0">
                    <span className="block text-xs text-muted-foreground">{episode.category}</span>
                    <span className="block break-words text-sm">{episode.title}</span>
                  </span>
                  {index === queueIndex && <span className="shrink-0 text-xs text-primary">Current topic</span>}
                </button>
              </li>
            ))}
          </ol>
        </details>
      )}
    </section>
  );
}

function formatTime(seconds: number) {
  return `${Math.floor(seconds / 60)}:${Math.floor(seconds % 60).toString().padStart(2, '0')}`;
}
