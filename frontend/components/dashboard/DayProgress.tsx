'use client';

import { motion } from 'framer-motion';

interface DayProgressProps {
  completion: number;
  completed: number;
  total: number;
}

export function DayProgress({ completion, completed, total }: DayProgressProps) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (completion / 100) * circumference;

  const getColor = () => {
    if (completion >= 80) return '#10b981';
    if (completion >= 50) return '#f59e0b';
    return '#6366f1';
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative">
        <svg width="130" height="130" className="-rotate-90">
          <circle
            cx="65"
            cy="65"
            r={radius}
            fill="none"
            stroke="#1f2937"
            strokeWidth="10"
          />
          <motion.circle
            cx="65"
            cy="65"
            r={radius}
            fill="none"
            stroke={getColor()}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            className="text-3xl font-black text-white"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            {completion}%
          </motion.span>
          <span className="text-xs text-gray-400">Today</span>
        </div>
      </div>
      <p className="text-sm text-gray-400">
        <span className="text-white font-semibold">{completed}</span> / {total} blocks
      </p>
    </div>
  );
}
