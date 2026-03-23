'use client';

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { useDailyLog } from '@/hooks/useDailyLog';
import { PeriodSection } from '@/components/dashboard/PeriodSection';
import { DayProgress } from '@/components/dashboard/DayProgress';
import { StreakBanner } from '@/components/dashboard/StreakBanner';

const PERIODS = ['Morning', 'Afternoon', 'Evening'] as const;

export default function DashboardPage() {
  const { fetchStreak, fetchBadges, fetchActiveTemplate, activeTemplate, dailyLogs } = useAppStore();
  const { logsByPeriod, completionByPeriod, totalCompletion, isLoading } = useDailyLog();

  useEffect(() => {
    fetchStreak();
    fetchBadges();
    fetchActiveTemplate();
  }, []);

  const completed = dailyLogs.filter((l) => l.isCompleted).length;
  const total = dailyLogs.length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6"
    >
      {/* Top banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-white">Today&apos;s Schedule</h1>
          <p className="text-gray-400 text-sm">{format(new Date(), 'EEEE, MMMM d, yyyy')}</p>

          {/* Active template badge */}
          {activeTemplate && (
            <div className="flex items-center gap-2 mt-2">
              <span className="text-xs text-gray-500">Template:</span>
              <div className="flex items-center gap-1.5">
                <div
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: activeTemplate.colorTheme }}
                />
                <span className="text-xs font-semibold text-gray-300">{activeTemplate.name}</span>
              </div>
              <Link
                href="/schedule"
                className="flex items-center gap-0.5 text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
              >
                Change <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          )}
        </div>
        <DayProgress completion={totalCompletion} completed={completed} total={total} />
      </div>

      {/* Streak + badges */}
      <StreakBanner />

      {/* Loading state */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-gray-900/50 rounded-2xl p-4 space-y-3 animate-pulse">
              <div className="h-4 bg-gray-800 rounded w-1/2" />
              <div className="h-2 bg-gray-800 rounded" />
              {[1, 2, 3].map((j) => (
                <div key={j} className="h-16 bg-gray-800 rounded-xl" />
              ))}
            </div>
          ))}
        </div>
      ) : (
        /* 3-column period layout */
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PERIODS.map((period) => (
            <motion.div
              key={period}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: period === 'Morning' ? 0.1 : period === 'Afternoon' ? 0.2 : 0.3 }}
              className="bg-gray-900/60 border border-gray-800 rounded-2xl p-4"
            >
              <PeriodSection
                period={period}
                logs={logsByPeriod(period)}
                completion={completionByPeriod(period)}
              />
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
