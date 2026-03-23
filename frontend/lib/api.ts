import axios from 'axios';
import type {
  Badge,
  BlockOrderItem,
  CompleteBlockResponse,
  CreateBlockRequest,
  CreateTemplateRequest,
  DailyLog,
  DailySummary,
  ScheduleBlock,
  ScheduleTemplate,
  StreakRecord,
  UpdateBlockRequest,
  UpdateTemplateRequest,
  UpdateWeeklyScheduleRequest,
  WeeklyAnalytics,
  WeeklyScheduleDay,
} from '@/types';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
});

// Legacy Schedule blocks (kept for backward compatibility)
export const getScheduleBlocks = () =>
  api.get<ScheduleBlock[]>('/schedule/blocks').then((r) => r.data);

export const createScheduleBlock = (data: Omit<ScheduleBlock, 'id'>) =>
  api.post<ScheduleBlock>('/schedule/blocks', data).then((r) => r.data);

export const updateScheduleBlock = (id: string, data: Omit<ScheduleBlock, 'id'>) =>
  api.put<ScheduleBlock>(`/schedule/blocks/${id}`, data).then((r) => r.data);

export const deleteScheduleBlock = (id: string) =>
  api.delete(`/schedule/blocks/${id}`);

// Templates
export const getTemplates = () =>
  api.get<ScheduleTemplate[]>('/templates').then((r) => r.data);

export const getTemplateById = (id: string) =>
  api.get<ScheduleTemplate>(`/templates/${id}`).then((r) => r.data);

export const createTemplate = (data: CreateTemplateRequest) =>
  api.post<ScheduleTemplate>('/templates', data).then((r) => r.data);

export const updateTemplate = (id: string, data: UpdateTemplateRequest) =>
  api.put<ScheduleTemplate>(`/templates/${id}`, data).then((r) => r.data);

export const deleteTemplate = (id: string) =>
  api.delete(`/templates/${id}`);

export const setDefaultTemplate = (id: string) =>
  api.post(`/templates/${id}/set-default`).then((r) => r.data);

export const duplicateTemplate = (id: string) =>
  api.post<ScheduleTemplate>(`/templates/${id}/duplicate`).then((r) => r.data);

// Template Blocks
export const getBlocksByTemplate = (templateId: string) =>
  api.get<ScheduleBlock[]>(`/templates/${templateId}/blocks`).then((r) => r.data);

export const createBlock = (templateId: string, data: CreateBlockRequest) =>
  api.post<ScheduleBlock>(`/templates/${templateId}/blocks`, data).then((r) => r.data);

export const updateBlock = (id: string, data: UpdateBlockRequest) =>
  api.put<ScheduleBlock>(`/blocks/${id}`, data).then((r) => r.data);

export const deleteBlock = (id: string) =>
  api.delete(`/blocks/${id}`);

export const reorderBlocks = (items: BlockOrderItem[]) =>
  api.patch('/blocks/reorder', { items }).then((r) => r.data);

// Weekly Schedule
export const getWeeklySchedule = () =>
  api.get<WeeklyScheduleDay[]>('/weekly-schedule').then((r) => r.data);

export const updateWeeklySchedule = (data: UpdateWeeklyScheduleRequest) =>
  api.put('/weekly-schedule', data).then((r) => r.data);

export const getTodayTemplate = () =>
  api.get<ScheduleTemplate>('/weekly-schedule/today').then((r) => r.data);

export const overrideTodayTemplate = (templateId: string | null) =>
  api.put('/daily-log/override-template', { templateId }).then((r) => r.data);

// Daily Log
export const getDailyLog = (date?: string) =>
  api.get<DailyLog[]>('/daily-log', { params: date ? { date } : {} }).then((r) => r.data);

export const completeBlock = (id: string) =>
  api.patch<CompleteBlockResponse>(`/daily-log/${id}/complete`).then((r) => r.data);

export const uncompleteBlock = (id: string) =>
  api.patch<DailyLog>(`/daily-log/${id}/uncomplete`).then((r) => r.data);

// Streak
export const getStreak = () =>
  api.get<StreakRecord>('/streak').then((r) => r.data);

// Badges
export const getBadges = () =>
  api.get<Badge[]>('/badges').then((r) => r.data);

// Analytics
export const getWeeklyAnalytics = () =>
  api.get<WeeklyAnalytics[]>('/analytics/weekly').then((r) => r.data);

export const getDailySummary = (date?: string) =>
  api.get<DailySummary>('/analytics/daily-summary', { params: date ? { date } : {} }).then((r) => r.data);

export default api;
