/**
 * Player Store
 * 使用 Zustand 管理播放器状态
 */

import { create } from 'zustand';
import { PlayerState } from '../types';

interface PlayerStore extends PlayerState {
  // Actions
  setCurrentPageIndex: (index: number) => void;
  nextPage: () => void;
  prevPage: () => void;
  play: () => void;
  pause: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export const usePlayerStore = create<PlayerStore>((set, get) => ({
  // Initial state
  currentPageIndex: 0,
  isPlaying: false,
  isPaused: false,
  progress: 0,
  totalPages: 0,

  // Actions
  setCurrentPageIndex: (index: number) => {
    const { totalPages } = get();
    if (index >= 0 && index < totalPages) {
      set({ currentPageIndex: index, progress: 0 });
    }
  },

  nextPage: () => {
    const { currentPageIndex, totalPages } = get();
    if (currentPageIndex < totalPages - 1) {
      set({ currentPageIndex: currentPageIndex + 1, progress: 0 });
    }
  },

  prevPage: () => {
    const { currentPageIndex } = get();
    if (currentPageIndex > 0) {
      set({ currentPageIndex: currentPageIndex - 1, progress: 0 });
    }
  },

  play: () => set({ isPlaying: true, isPaused: false }),

  pause: () => set({ isPaused: true }),

  reset: () => set({ currentPageIndex: 0, isPlaying: false, isPaused: false, progress: 0 }),

  setProgress: (progress: number) => set({ progress }),
}));
