'use client';

import { create } from 'zustand';
import { z } from 'zod';

import { getBriefingAudioUrl } from '@/lib/briefings/audio-url';
import type { BriefingAudio } from '@/types/audio';

export const PLAYBACK_SPEEDS = [0.75, 1, 1.25, 1.5] as const;

type PlaybackSpeed = (typeof PLAYBACK_SPEEDS)[number];

const savedQueueSchema = z.object({
  queue: z.array(z.object({
    id: z.string(),
    title: z.string(),
    category: z.string(),
    duration: z.number(),
    audioUrl: z.string(),
  })),
  queueIndex: z.number().int().nonnegative(),
});

type AudioStore = {
  currentTrack: BriefingAudio | null;

  queue: readonly BriefingAudio[];
  queueIndex: number;
  skipTopic: (direction: -1 | 1) => void;
  jumpToTopic: (index: number) => void;

  playQueue: (tracks: readonly BriefingAudio[]) => void;

  isPlaying: boolean;

  currentTime: number;

  duration: number;

  playbackSpeed: PlaybackSpeed;

  setPlaybackSpeed: (speed: PlaybackSpeed) => void;

  audio: HTMLAudioElement | null;

  error: string | null;

  setTrack: (
    track: BriefingAudio,
    autoplay?: boolean
  ) => void;

  togglePlay: () => void;

  setCurrentTime: (
    time: number
  ) => void;

  initializeAudio: (
    audio: HTMLAudioElement,
    userId: string,
    onQueueTrackChange: (id: string) => void,
  ) => (() => void);
};

export const useAudioStore =
  create<AudioStore>((set, get) => {
    let loadTrack: ((track: BriefingAudio) => void) | undefined;
    let savePosition: (() => void) | undefined;
    let notifyQueueTrackChange: ((id: string) => void) | undefined;

    const selectTrack = (track: BriefingAudio, autoplay: boolean) => {
      const { audio, currentTrack } = get();

      if (currentTrack?.id === track.id) {
        if (autoplay && audio?.paused) get().togglePlay();
        return;
      }

      savePosition?.();
      audio?.pause();
      set({ currentTrack: track, currentTime: 0, duration: 0, isPlaying: false, error: null });

      if (!audio) return;
      loadTrack?.(track);
      if (autoplay) get().togglePlay();
    };

    const moveInQueue = (nextIndex: number, autoplay: boolean) => {
      const { queue, queueIndex } = get();
      const track = queue[nextIndex];
      if (!track || nextIndex === queueIndex) return;

      set({ queueIndex: nextIndex });
      selectTrack(track, autoplay);
      notifyQueueTrackChange?.(track.id);
    };

    return {
      currentTrack: null,

      queue: [],
      queueIndex: -1,

      playQueue: (tracks) => {
        const [first] = tracks;
        if (!first) return;
        set({ queue: [...tracks], queueIndex: 0 });
        selectTrack(first, true);
      },

      skipTopic: (direction) => get().jumpToTopic(get().queueIndex + direction),

      jumpToTopic: (index) => moveInQueue(index, get().isPlaying),

      isPlaying: false,

      currentTime: 0,

      duration: 0,

      playbackSpeed: 1,

      setPlaybackSpeed: (speed) => {
        const { audio } = get();
        if (audio) {
          audio.defaultPlaybackRate = speed;
          audio.playbackRate = speed;
        }
        set({ playbackSpeed: speed });
      },

      audio: null,

      error: null,

      setTrack: (track, autoplay = true) => {
        if (get().currentTrack?.id !== track.id) set({ queue: [], queueIndex: -1 });
        selectTrack(track, autoplay);
      },

      togglePlay: () => {
        const { audio, currentTrack } = get();

        if (!audio) return;

        if (!audio.paused) {
          audio.pause();

          set({
            isPlaying: false,
          });
        } else {
          set({ error: null });
          void audio.play().catch((error: DOMException) => {
            if (error.name === 'AbortError' || get().audio !== audio || get().currentTrack !== currentTrack) return;
            set({ isPlaying: false, error: error.name === 'NotAllowedError'
              ? 'Press Play to start listening.'
              : 'Unable to play this audio. Please try again.' });
          });
        }
      },

      setCurrentTime: (time) => {
        const { audio, duration } = get();
        if (!audio || duration <= 0 || !Number.isFinite(time)) return;
        audio.currentTime = Math.max(0, Math.min(time, duration));
        savePosition?.();
        set({
          currentTime: audio.currentTime,
        });
      },

      initializeAudio: (audio, userId, onQueueTrackChange) => {
        notifyQueueTrackChange = onQueueTrackChange;
        let positionKey: string | undefined;
        let resumePosition: number | undefined;
        let lastSavedSecond: number | undefined;

        loadTrack = (track) => {
          positionKey = `rozcast:playback:${userId}:${track.id}`;
          resumePosition = 0;
          lastSavedSecond = undefined;
          try {
            const saved = Number(window.localStorage.getItem(positionKey));
            if (Number.isFinite(saved) && saved > 0) resumePosition = saved;
          } catch {
            // Playback remains available when browser storage is blocked.
          }
          audio.src = track.audioUrl;
        };

        const persistPosition = () => {
          if (!positionKey || resumePosition !== undefined || !Number.isFinite(audio.currentTime)) return;

          const seconds = audio.ended || audio.currentTime >= audio.duration
            ? 0
            : Math.floor(audio.currentTime);
          if (seconds === lastSavedSecond) return;
          lastSavedSecond = seconds;

          try {
            if (seconds > 0) window.localStorage.setItem(positionKey, String(seconds));
            else window.localStorage.removeItem(positionKey);
          } catch {
            // Playback remains available when browser storage is blocked.
          }
        };
        savePosition = persistPosition;

        const sync = () => {
          if (resumePosition !== undefined) return;
          set({
            currentTime: audio.currentTime,
            duration: Number.isFinite(audio.duration) ? audio.duration : 0,
          });
        };
        const restorePosition = () => {
          if (resumePosition !== undefined) {
            if (resumePosition > 0 && resumePosition < audio.duration) {
              audio.currentTime = resumePosition;
            }
            resumePosition = undefined;
          }
          sync();
        };
        const updatePosition = () => {
          sync();
          persistPosition();
        };
        const playing = () => set({ isPlaying: true, error: null });
        const paused = () => {
          persistPosition();
          set({ isPlaying: false });
        };
        const ended = () => {
          if (!audio.ended) return;
          paused();
          moveInQueue(get().queueIndex + 1, true);
        };
        const failed = () => set({ isPlaying: false, error: 'Unable to load this audio. Please try again.' });
        const listeners = {
          timeupdate: updatePosition, loadedmetadata: restorePosition, durationchange: sync,
          play: playing, pause: paused, ended, error: failed,
        };
        for (const [name, listener] of Object.entries(listeners)) audio.addEventListener(name, listener);
        window.addEventListener('pagehide', persistPosition);
        audio.preload = 'metadata';
        audio.defaultPlaybackRate = get().playbackSpeed;
        audio.playbackRate = get().playbackSpeed;

        const queueKey = `rozcast:queue:${userId}`;
        try {
          const saved = savedQueueSchema.safeParse(JSON.parse(window.localStorage.getItem(queueKey) ?? 'null'));
          if (saved.success) {
            const { queueIndex } = saved.data;
            const queue = saved.data.queue.map((track) => ({
              ...track,
              audioUrl: getBriefingAudioUrl(track.id),
            }));
            const active = queue[queueIndex];
            const { currentTrack } = get();
            if (active && (!currentTrack || currentTrack.id === active.id)) {
              set({ queue, queueIndex, currentTrack: currentTrack ?? active });
            }
          }
        } catch {
          // Invalid or unavailable storage does not prevent playback.
        }

        const unsubscribeQueue = useAudioStore.subscribe(({ queue, queueIndex }, previous) => {
          if (queue === previous.queue && queueIndex === previous.queueIndex) return;
          try {
            if (queue.length) window.localStorage.setItem(queueKey, JSON.stringify({ queue, queueIndex }));
            else window.localStorage.removeItem(queueKey);
          } catch {
            // The current queue remains usable without storage.
          }
        });

        set({ audio });
        const track = get().currentTrack;
        if (track) loadTrack(track);

        return () => {
          unsubscribeQueue();
          persistPosition();
          window.removeEventListener('pagehide', persistPosition);
          for (const [name, listener] of Object.entries(listeners)) audio.removeEventListener(name, listener);
          audio.pause();
          audio.removeAttribute('src');
          audio.load();
          if (get().audio === audio) {
            loadTrack = undefined;
            savePosition = undefined;
            notifyQueueTrackChange = undefined;
            set({ audio: null, currentTrack: null, queue: [], queueIndex: -1, currentTime: 0, duration: 0, isPlaying: false, error: null });
          }
        };
      },
    };
  });
