import { create } from 'zustand';
import { format } from 'date-fns';
import type {
  Badge,
  BlockOrderItem,
  CreateBlockRequest,
  CreateTemplateRequest,
  DailyLog,
  ScheduleTemplate,
  StreakRecord,
  UpdateBlockRequest,
  UpdateTemplateRequest,
  UpdateWeeklyScheduleRequest,
  WeeklyScheduleDay,
} from '@/types';
import {
  getBadges,
  getDailyLog,
  getStreak,
  completeBlock,
  uncompleteBlock,
  getTemplates,
  createTemplate as apiCreateTemplate,
  updateTemplate as apiUpdateTemplate,
  deleteTemplate as apiDeleteTemplate,
  duplicateTemplate as apiDuplicateTemplate,
  setDefaultTemplate as apiSetDefaultTemplate,
  createBlock as apiCreateBlock,
  updateBlock as apiUpdateBlock,
  deleteBlock as apiDeleteBlock,
  reorderBlocks as apiReorderBlocks,
  getWeeklySchedule,
  updateWeeklySchedule as apiUpdateWeeklySchedule,
  getTodayTemplate,
} from '@/lib/api';

interface AppState {
  // Existing
  dailyLogs: DailyLog[];
  streak: StreakRecord | null;
  badges: Badge[];
  selectedDate: Date;
  isLoading: boolean;
  newlyUnlockedBadges: Badge[];

  // New template state
  templates: ScheduleTemplate[];
  weeklySchedule: WeeklyScheduleDay[];
  activeTemplate: ScheduleTemplate | null;
  templatesLoading: boolean;

  // Existing actions
  fetchDailyLog: (date?: Date) => Promise<void>;
  completeBlock: (id: string) => Promise<Badge[]>;
  uncompleteBlock: (id: string) => Promise<void>;
  fetchStreak: () => Promise<void>;
  fetchBadges: () => Promise<void>;
  setSelectedDate: (date: Date) => void;
  clearNewBadges: () => void;

  // Template actions
  fetchTemplates: () => Promise<void>;
  createTemplate: (data: CreateTemplateRequest) => Promise<ScheduleTemplate>;
  updateTemplate: (id: string, data: UpdateTemplateRequest) => Promise<void>;
  deleteTemplate: (id: string) => Promise<void>;
  duplicateTemplate: (id: string) => Promise<void>;
  setDefaultTemplate: (id: string) => Promise<void>;

  // Block actions
  createBlock: (templateId: string, data: CreateBlockRequest) => Promise<void>;
  updateBlock: (id: string, data: UpdateBlockRequest) => Promise<void>;
  deleteBlock: (id: string) => Promise<void>;
  reorderBlocks: (items: BlockOrderItem[]) => Promise<void>;

  // Weekly schedule actions
  fetchWeeklySchedule: () => Promise<void>;
  updateWeeklySchedule: (data: UpdateWeeklyScheduleRequest) => Promise<void>;
  fetchActiveTemplate: () => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  dailyLogs: [],
  streak: null,
  badges: [],
  selectedDate: new Date(),
  isLoading: false,
  newlyUnlockedBadges: [],
  templates: [],
  weeklySchedule: [],
  activeTemplate: null,
  templatesLoading: false,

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
    set((state) => ({
      dailyLogs: state.dailyLogs.map((log) =>
        log.id === id ? { ...log, isCompleted: true, completedAt: new Date().toISOString() } : log
      ),
    }));

    try {
      const result = await completeBlock(id);
      set((state) => ({
        dailyLogs: state.dailyLogs.map((log) => (log.id === id ? result.log : log)),
        newlyUnlockedBadges: result.newBadges,
      }));
      await get().fetchStreak();
      await get().fetchBadges();
      return result.newBadges;
    } catch (e) {
      console.error('Failed to complete block:', e);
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

  fetchTemplates: async () => {
    set({ templatesLoading: true });
    try {
      const templates = await getTemplates();
      set({ templates, templatesLoading: false });
    } catch (e) {
      console.error('Failed to fetch templates:', e);
      set({ templatesLoading: false });
    }
  },

  createTemplate: async (data: CreateTemplateRequest) => {
    const template = await apiCreateTemplate(data);
    set((state) => ({ templates: [...state.templates, template] }));
    return template;
  },

  updateTemplate: async (id: string, data: UpdateTemplateRequest) => {
    const updated = await apiUpdateTemplate(id, data);
    set((state) => ({
      templates: state.templates.map((t) => (t.id === id ? updated : t)),
    }));
  },

  deleteTemplate: async (id: string) => {
    await apiDeleteTemplate(id);
    set((state) => ({ templates: state.templates.filter((t) => t.id !== id) }));
  },

  duplicateTemplate: async (id: string) => {
    const copy = await apiDuplicateTemplate(id);
    set((state) => ({ templates: [...state.templates, copy] }));
  },

  setDefaultTemplate: async (id: string) => {
    await apiSetDefaultTemplate(id);
    set((state) => ({
      templates: state.templates.map((t) => ({ ...t, isDefault: t.id === id })),
    }));
  },

  createBlock: async (templateId: string, data: CreateBlockRequest) => {
    await apiCreateBlock(templateId, data);
    await get().fetchTemplates();
  },

  updateBlock: async (id: string, data: UpdateBlockRequest) => {
    await apiUpdateBlock(id, data);
    await get().fetchTemplates();
  },

  deleteBlock: async (id: string) => {
    await apiDeleteBlock(id);
    await get().fetchTemplates();
  },

  reorderBlocks: async (items: BlockOrderItem[]) => {
    await apiReorderBlocks(items);
  },

  fetchWeeklySchedule: async () => {
    try {
      const weeklySchedule = await getWeeklySchedule();
      set({ weeklySchedule });
    } catch (e) {
      console.error('Failed to fetch weekly schedule:', e);
    }
  },

  updateWeeklySchedule: async (data: UpdateWeeklyScheduleRequest) => {
    await apiUpdateWeeklySchedule(data);
    await get().fetchWeeklySchedule();
  },

  fetchActiveTemplate: async () => {
    try {
      const template = await getTodayTemplate();
      set({ activeTemplate: template });
    } catch (e) {
      // 204 No Content means no template for today
      set({ activeTemplate: null });
    }
  },
}));
