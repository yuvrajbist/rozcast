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
    audio: HTMLAudioElement
  ) => (() => void);
};

export const useAudioStore =
  create<AudioStore>((set, get) => ({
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

      audio?.pause();

      set({ currentTrack: track, currentTime: 0, duration: 0, isPlaying: false, error: null });

      if (!audio) return;

      audio.src = track.audioUrl;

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
      set({
        currentTime: audio.currentTime,
      });
    },

    initializeAudio: (audio) => {
      const sync = () => set({ currentTime: audio.currentTime,
        duration: Number.isFinite(audio.duration) ? audio.duration : 0 });
      const playing = () => set({ isPlaying: true, error: null });
      const paused = () => set({ isPlaying: false });
      const failed = () => set({ isPlaying: false, error: 'Unable to load this audio. Please try again.' });
      const listeners = { timeupdate: sync, loadedmetadata: sync, durationchange: sync,
        play: playing, pause: paused, ended: paused, error: failed };
      for (const [name, listener] of Object.entries(listeners)) audio.addEventListener(name, listener);
      audio.preload = 'metadata';

      set({
        audio,
      });
      const track = get().currentTrack;
      if (track) audio.src = track.audioUrl;
      return () => {
        for (const [name, listener] of Object.entries(listeners)) audio.removeEventListener(name, listener);
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
        if (get().audio === audio) set({ audio: null, isPlaying: false });
      };
    },
  }));
