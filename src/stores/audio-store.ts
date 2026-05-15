'use client';

import { create } from 'zustand';

import { BriefingAudio } from '@/types/audio';

type AudioStore = {
  currentTrack: BriefingAudio | null;

  isPlaying: boolean;

  currentTime: number;

  duration: number;

  audio: HTMLAudioElement | null;

  setTrack: (
    track: BriefingAudio
  ) => void;

  togglePlay: () => void;

  setCurrentTime: (
    time: number
  ) => void;

  initializeAudio: (
    audio: HTMLAudioElement
  ) => void;
};

export const useAudioStore =
  create<AudioStore>((set, get) => ({
    currentTrack: null,

    isPlaying: false,

    currentTime: 0,

    duration: 0,

    audio: null,

    setTrack: (track) => {
      const audio = get().audio;

      if (!audio) return;

      audio.src = track.audioUrl;

      audio.play();

      set({
        currentTrack: track,
        isPlaying: true,
      });
    },

    togglePlay: () => {
      const audio = get().audio;

      if (!audio) return;

      if (get().isPlaying) {
        audio.pause();

        set({
          isPlaying: false,
        });
      } else {
        audio.play();

        set({
          isPlaying: true,
        });
      }
    },

    setCurrentTime: (time) => {
      set({
        currentTime: time,
      });
    },

    initializeAudio: (audio) => {
      audio.addEventListener(
        'timeupdate',
        () => {
          set({
            currentTime: audio.currentTime,
            duration: audio.duration || 0,
          });
        }
      );

      audio.addEventListener(
        'ended',
        () => {
          set({
            isPlaying: false,
          });
        }
      );

      set({
        audio,
      });
    },
  }));