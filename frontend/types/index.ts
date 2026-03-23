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
