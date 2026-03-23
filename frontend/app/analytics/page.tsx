'use client';

import { motion } from 'framer-motion';
import { Trophy, Zap, TrendingUp } from 'lucide-react';
import { useAnalytics } from '@/hooks/useAnalytics';
import { useStreak } from '@/hooks/useStreak';
import { WeeklyBarChart } from '@/components/analytics/WeeklyBarChart';
import { PeriodDonutChart } from '@/components/analytics/PeriodDonutChart';

export default function AnalyticsPage() {
  const { weeklyData, dailySummary, isLoading } = useAnalytics();
  const { streak } = useStreak();

  const totalCompletedThisWeek = weeklyData.reduce((sum, d) => {
    const avg = (d.morningCompletion + d.afternoonCompletion + d.eveningCompletion) / 3;
    return sum + (avg > 0 ? 1 : 0);
  }, 0);

  const mostProductivePeriod = () => {
    if (!weeklyData.length) return 'N/A';
    const morningAvg = weeklyData.reduce((s, d) => s + d.morningCompletion, 0) / weeklyData.length;
    const afternoonAvg = weeklyData.reduce((s, d) => s + d.afternoonCompletion, 0) / weeklyData.length;
    const eveningAvg = weeklyData.reduce((s, d) => s + d.eveningCompletion, 0) / weeklyData.length;
    const max = Math.max(morningAvg, afternoonAvg, eveningAvg);
    if (max === morningAvg) return '☀️ Morning';
    if (max === afternoonAvg) return '🌤 Afternoon';
    return '🌙 Evening';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6"
    >
      <div>
        <h1 className="text-2xl font-black text-white">Analytics</h1>
        <p className="text-gray-400 text-sm">Your performance over the last 7 days</p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <div className="h-64 bg-gray-900/50 rounded-2xl animate-pulse" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => <div key={i} className="h-28 bg-gray-900/50 rounded-2xl animate-pulse" />)}
          </div>
        </div>
      ) : (
        <>
          {/* Stats cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-gray-900/80 border border-gray-800 rounded-2xl p-5"
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-orange-500/10 rounded-lg">
                  <Trophy className="w-5 h-5 text-orange-400" />
                </div>
                <span className="text-gray-400 text-sm">Best Streak</span>
              </div>
              <div className="text-3xl font-black text-white">{streak?.longestStreak ?? 0}</div>
              <div className="text-gray-500 text-xs mt-1">days in a row</div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="bg-gray-900/80 border border-gray-800 rounded-2xl p-5"
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-green-500/10 rounded-lg">
                  <Zap className="w-5 h-5 text-green-400" />
                </div>
                <span className="text-gray-400 text-sm">Active Days This Week</span>
              </div>
              <div className="text-3xl font-black text-white">{totalCompletedThisWeek}</div>
              <div className="text-gray-500 text-xs mt-1">out of 7 days</div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-gray-900/80 border border-gray-800 rounded-2xl p-5"
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-blue-500/10 rounded-lg">
                  <TrendingUp className="w-5 h-5 text-blue-400" />
                </div>
                <span className="text-gray-400 text-sm">Most Productive</span>
              </div>
              <div className="text-2xl font-black text-white">{mostProductivePeriod()}</div>
              <div className="text-gray-500 text-xs mt-1">highest avg completion</div>
            </motion.div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <WeeklyBarChart data={weeklyData} />
            </div>
            <div>
              <PeriodDonutChart data={weeklyData} />
            </div>
          </div>

          {/* Today summary */}
          {dailySummary && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="bg-gray-900/80 border border-gray-800 rounded-2xl p-5"
            >
              <h3 className="text-white font-bold mb-4">Today&apos;s Summary</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: 'Total', value: `${dailySummary.totalCompletion}%`, color: 'text-white' },
                  { label: 'Morning', value: `${dailySummary.morningCompletion}%`, color: 'text-blue-400' },
                  { label: 'Afternoon', value: `${dailySummary.afternoonCompletion}%`, color: 'text-orange-400' },
                  { label: 'Evening', value: `${dailySummary.eveningCompletion}%`, color: 'text-purple-400' },
                ].map((item) => (
                  <div key={item.label} className="text-center">
                    <div className={`text-2xl font-black ${item.color}`}>{item.value}</div>
                    <div className="text-gray-500 text-xs mt-1">{item.label}</div>
                  </div>
                ))}
              </div>
              <div className="mt-3 text-center text-gray-400 text-sm">
                {dailySummary.completedBlocks} / {dailySummary.totalBlocks} blocks completed
              </div>
            </motion.div>
          )}
        </>
      )}
    </motion.div>
  );
}
