import { create } from 'zustand';
import { format } from 'date-fns';
import type { Badge, DailyLog, StreakRecord } from '@/types';
import { getBadges, getDailyLog, getStreak, completeBlock, uncompleteBlock } from '@/lib/api';

interface AppState {
  dailyLogs: DailyLog[];
  streak: StreakRecord | null;
  badges: Badge[];
  selectedDate: Date;
  isLoading: boolean;
  newlyUnlockedBadges: Badge[];

  fetchDailyLog: (date?: Date) => Promise<void>;
  completeBlock: (id: string) => Promise<Badge[]>;
  uncompleteBlock: (id: string) => Promise<void>;
  fetchStreak: () => Promise<void>;
  fetchBadges: () => Promise<void>;
  setSelectedDate: (date: Date) => void;
  clearNewBadges: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  dailyLogs: [],
  streak: null,
  badges: [],
  selectedDate: new Date(),
  isLoading: false,
  newlyUnlockedBadges: [],

  fetchDailyLog: async (date?: Date) => {
    set({ isLoading: true });
    try {
      const d = date || get().selectedDate;
      const dateStr = format(d, 'yyyy-MM-dd');
      const logs = await getDailyLog(dateStr);
      set({ dailyLogs: logs, isLoading: false });
    } catch (e) {
      console.error('Failed to fetch daily log:', e);
      set({ isLoading: false });
    }
  },

  completeBlock: async (id: string) => {
    // Optimistic update
    set((state) => ({
      dailyLogs: state.dailyLogs.map((log) =>
        log.id === id ? { ...log, isCompleted: true, completedAt: new Date().toISOString() } : log
      ),
    }));

    try {
      const result = await completeBlock(id);
      set((state) => ({
        dailyLogs: state.dailyLogs.map((log) =>
          log.id === id ? result.log : log
        ),
        newlyUnlockedBadges: result.newBadges,
      }));
      // Refresh streak
      await get().fetchStreak();
      await get().fetchBadges();
      return result.newBadges;
    } catch (e) {
      console.error('Failed to complete block:', e);
      // Revert optimistic update
      set((state) => ({
        dailyLogs: state.dailyLogs.map((log) =>
          log.id === id ? { ...log, isCompleted: false, completedAt: null } : log
        ),
      }));
      return [];
    }
  },

  uncompleteBlock: async (id: string) => {
    set((state) => ({
      dailyLogs: state.dailyLogs.map((log) =>
        log.id === id ? { ...log, isCompleted: false, completedAt: null } : log
      ),
    }));

    try {
      const log = await uncompleteBlock(id);
      set((state) => ({
        dailyLogs: state.dailyLogs.map((l) => (l.id === id ? log : l)),
      }));
      await get().fetchStreak();
    } catch (e) {
      console.error('Failed to uncomplete block:', e);
      await get().fetchDailyLog();
    }
  },

  fetchStreak: async () => {
    try {
      const streak = await getStreak();
      set({ streak });
    } catch (e) {
      console.error('Failed to fetch streak:', e);
    }
  },

  fetchBadges: async () => {
    try {
      const badges = await getBadges();
      set({ badges });
    } catch (e) {
      console.error('Failed to fetch badges:', e);
    }
  },

  setSelectedDate: (date: Date) => set({ selectedDate: date }),

  clearNewBadges: () => set({ newlyUnlockedBadges: [] }),
}));
