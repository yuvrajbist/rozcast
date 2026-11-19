'use client';

import { create } from 'zustand';

import { BriefingAudio } from '@/types/audio';

type AudioStore = {
  currentTrack: BriefingAudio | null;

  isPlaying: boolean;

  currentTime: number;

  duration: number;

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
    userId: string
  ) => (() => void);
};

export const useAudioStore =
  create<AudioStore>((set, get) => {
    let loadTrack: ((track: BriefingAudio) => void) | undefined;
    let savePosition: (() => void) | undefined;

    return {
      currentTrack: null,

      isPlaying: false,

      currentTime: 0,

      duration: 0,

      audio: null,

      error: null,

      setTrack: (track, autoplay = true) => {
        const audio = get().audio;

        if (get().currentTrack?.id === track.id) {
          if (autoplay && audio?.paused) get().togglePlay();
          return;
        }

        savePosition?.();
        audio?.pause();

        set({ currentTrack: track, currentTime: 0, duration: 0, isPlaying: false, error: null });

        if (!audio) return;

        loadTrack?.(track);

        if (autoplay) get().togglePlay();
      },

      togglePlay: () => {
        const audio = get().audio;

        if (!audio) return;

        if (!audio.paused) {
          audio.pause();

          set({
            isPlaying: false,
          });
        } else {
          set({ error: null });
          void audio.play().catch((error: DOMException) => {
            if (error.name === 'AbortError') return;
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

      initializeAudio: (audio, userId) => {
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
        const failed = () => set({ isPlaying: false, error: 'Unable to load this audio. Please try again.' });
        const listeners = {
          timeupdate: updatePosition, loadedmetadata: restorePosition, durationchange: sync,
          play: playing, pause: paused, ended: paused, error: failed,
        };
        for (const [name, listener] of Object.entries(listeners)) audio.addEventListener(name, listener);
        window.addEventListener('pagehide', persistPosition);
        audio.preload = 'metadata';

        set({ audio });
        const track = get().currentTrack;
        if (track) loadTrack(track);

        return () => {
          persistPosition();
          window.removeEventListener('pagehide', persistPosition);
          for (const [name, listener] of Object.entries(listeners)) audio.removeEventListener(name, listener);
          audio.pause();
          audio.removeAttribute('src');
          audio.load();
          if (get().audio === audio) {
            loadTrack = undefined;
            savePosition = undefined;
            set({ audio: null, currentTrack: null, currentTime: 0, duration: 0, isPlaying: false, error: null });
          }
        };
      },
    };
  });
