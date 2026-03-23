'use client';

import { motion } from 'framer-motion';
import { Sun, Sunset, Moon } from 'lucide-react';
import { TaskBlock } from './TaskBlock';
import type { DailyLog, Period } from '@/types';

const periodConfig = {
  Morning: { icon: Sun, color: 'text-amber-400', bg: 'bg-amber-500', label: 'Morning' },
  Afternoon: { icon: Sunset, color: 'text-orange-400', bg: 'bg-orange-500', label: 'Afternoon' },
  Evening: { icon: Moon, color: 'text-indigo-400', bg: 'bg-indigo-500', label: 'Evening' },
};

interface PeriodSectionProps {
  period: Period;
  logs: DailyLog[];
  completion: number;
}

export function PeriodSection({ period, logs, completion }: PeriodSectionProps) {
  const config = periodConfig[period];
  const Icon = config.icon;

  return (
    <div className="flex flex-col gap-3">
      {/* Period Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon className={`w-4 h-4 ${config.color}`} />
          <span className="text-sm font-bold text-white uppercase tracking-wider">{config.label}</span>
        </div>
        <span className={`text-sm font-bold ${config.color}`}>{completion}%</span>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
        <motion.div
          className={`h-full ${config.bg} rounded-full`}
          initial={{ width: 0 }}
          animate={{ width: `${completion}%` }}
          transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
        />
      </div>

      {/* Task blocks */}
      <div className="flex flex-col gap-2">
        {logs.length === 0 ? (
          <p className="text-gray-600 text-sm text-center py-4">No tasks scheduled</p>
        ) : (
          logs.map((log, i) => (
            <motion.div
              key={log.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <TaskBlock log={log} />
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
