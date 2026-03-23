import axios from 'axios';
import type { Badge, CompleteBlockResponse, DailyLog, DailySummary, ScheduleBlock, StreakRecord, WeeklyAnalytics } from '@/types';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
});

// Schedule
export const getScheduleBlocks = () =>
  api.get<ScheduleBlock[]>('/schedule/blocks').then((r) => r.data);

export const createScheduleBlock = (data: Omit<ScheduleBlock, 'id'>) =>
  api.post<ScheduleBlock>('/schedule/blocks', data).then((r) => r.data);

export const updateScheduleBlock = (id: string, data: Omit<ScheduleBlock, 'id'>) =>
  api.put<ScheduleBlock>(`/schedule/blocks/${id}`, data).then((r) => r.data);

export const deleteScheduleBlock = (id: string) =>
  api.delete(`/schedule/blocks/${id}`);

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
