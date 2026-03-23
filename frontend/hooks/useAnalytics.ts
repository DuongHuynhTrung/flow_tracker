import { useEffect, useState } from 'react';
import { getWeeklyAnalytics, getDailySummary } from '@/lib/api';
import type { WeeklyAnalytics, DailySummary } from '@/types';

export function useAnalytics() {
  const [weeklyData, setWeeklyData] = useState<WeeklyAnalytics[]>([]);
  const [dailySummary, setDailySummary] = useState<DailySummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        const [weekly, summary] = await Promise.all([
          getWeeklyAnalytics(),
          getDailySummary(),
        ]);
        setWeeklyData(weekly);
        setDailySummary(summary);
      } catch (e) {
        console.error('Failed to load analytics:', e);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  return { weeklyData, dailySummary, isLoading };
}
