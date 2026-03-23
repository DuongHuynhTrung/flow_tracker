import { useEffect } from 'react';
import { useAppStore } from '@/store/useAppStore';

export function useStreak() {
  const { streak, badges, fetchStreak, fetchBadges } = useAppStore();

  useEffect(() => {
    fetchStreak();
    fetchBadges();
  }, []);

  return { streak, badges };
}
