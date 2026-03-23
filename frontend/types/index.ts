export type Category = 'Exercise' | 'Code' | 'Language' | 'Break';
export type Period = 'Morning' | 'Afternoon' | 'Evening';

export interface ScheduleBlock {
  id: string;
  title: string;
  category: Category;
  startTime: string;
  endTime: string;
  period: Period;
  isTemplate: boolean;
  sortOrder: number;
  notes?: string | null;
  templateId?: string | null;
}

export interface ScheduleTemplate {
  id: string;
  name: string;
  description: string;
  colorTheme: string;
  isDefault: boolean;
  blockCount: number;
  blocks: ScheduleBlock[];
  createdAt: string;
  updatedAt: string;
}

export interface WeeklyScheduleDay {
  dayOfWeek: number;
  dayName: string;
  templateId: string | null;
  templateName: string | null;
  templateColor: string | null;
}

export interface CreateTemplateRequest {
  name: string;
  description: string;
  colorTheme: string;
}

export interface UpdateTemplateRequest {
  name: string;
  description: string;
  colorTheme: string;
  isDefault: boolean;
}

export interface CreateBlockRequest {
  title: string;
  category: Category;
  startTime: string;
  endTime: string;
  period: Period;
  notes?: string;
  templateId?: string;
  isTemplate: boolean;
}

export interface UpdateBlockRequest {
  title: string;
  category: Category;
  startTime: string;
  endTime: string;
  period: Period;
  notes?: string;
  isTemplate: boolean;
}

export interface BlockOrderItem {
  blockId: string;
  sortOrder: number;
}

export interface UpdateWeeklyScheduleRequest {
  dayOfWeek: number;
  templateId: string | null;
}

export interface DailyLog {
  id: string;
  date: string;
  scheduleBlock: ScheduleBlock;
  isCompleted: boolean;
  completedAt: string | null;
}

export interface StreakRecord {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  iconEmoji: string;
  requiredStreak: number;
  isUnlocked: boolean;
  unlockedAt: string | null;
}

export interface WeeklyAnalytics {
  date: string;
  morningCompletion: number;
  afternoonCompletion: number;
  eveningCompletion: number;
  totalCompletion: number;
}

export interface DailySummary {
  date: string;
  morningCompletion: number;
  afternoonCompletion: number;
  eveningCompletion: number;
  totalCompletion: number;
  totalBlocks: number;
  completedBlocks: number;
}

export interface CompleteBlockResponse {
  log: DailyLog;
  newBadges: Badge[];
}
