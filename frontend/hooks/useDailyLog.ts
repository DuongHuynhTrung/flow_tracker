import { useEffect } from 'react';
import { useAppStore } from '@/store/useAppStore';
import type { Period } from '@/types';

export function useDailyLog() {
  const { dailyLogs, isLoading, fetchDailyLog, selectedDate } = useAppStore();

  useEffect(() => {
    fetchDailyLog(selectedDate);
  }, [selectedDate]);

  const logsByPeriod = (period: Period) =>
    dailyLogs.filter((l) => l.scheduleBlock.period === period);

  const completionByPeriod = (period: Period) => {
    const logs = logsByPeriod(period);
    if (!logs.length) return 0;
    return Math.round((logs.filter((l) => l.isCompleted).length / logs.length) * 100);
  };

  const totalCompletion = dailyLogs.length
    ? Math.round((dailyLogs.filter((l) => l.isCompleted).length / dailyLogs.length) * 100)
    : 0;

  return { dailyLogs, isLoading, logsByPeriod, completionByPeriod, totalCompletion };
}
