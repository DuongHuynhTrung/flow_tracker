'use client';

import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Circle, Clock } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { fireConfetti, playTing } from '@/components/ui/ConfettiEffect';
import { BadgeModal } from '@/components/ui/BadgeModal';
import type { Badge, DailyLog } from '@/types';

const categoryStyles = {
  Exercise: {
    bg: 'bg-green-950/50',
    border: 'border-green-500/40',
    accent: 'bg-green-500',
    badge: 'bg-green-500/20 text-green-400 border-green-500/30',
    text: 'text-green-400',
  },
  Code: {
    bg: 'bg-red-950/50',
    border: 'border-red-500/40',
    accent: 'bg-red-500',
    badge: 'bg-red-500/20 text-red-400 border-red-500/30',
    text: 'text-red-400',
  },
  Language: {
    bg: 'bg-yellow-950/50',
    border: 'border-yellow-500/40',
    accent: 'bg-yellow-500',
    badge: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    text: 'text-yellow-400',
  },
  Break: {
    bg: 'bg-gray-800/50',
    border: 'border-gray-600/40',
    accent: 'bg-gray-500',
    badge: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
    text: 'text-gray-400',
  },
};

interface TaskBlockProps {
  log: DailyLog;
}

export function TaskBlock({ log }: TaskBlockProps) {
  const blockRef = useRef<HTMLDivElement>(null);
  const { completeBlock, uncompleteBlock } = useAppStore();
  const [showBadge, setShowBadge] = useState<Badge | null>(null);

  const styles = categoryStyles[log.scheduleBlock.category] ?? categoryStyles.Break;

  const handleToggle = async () => {
    if (log.isCompleted) {
      await uncompleteBlock(log.id);
      return;
    }

    const rect = blockRef.current?.getBoundingClientRect();
    if (rect) {
      fireConfetti(rect);
      playTing();
    }

    const newBadges = await completeBlock(log.id);
    if (newBadges.length > 0) {
      setShowBadge(newBadges[0]);
    }
  };

  return (
    <>
      <motion.div
        ref={blockRef}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        onClick={handleToggle}
        className={`relative flex items-center gap-3 rounded-xl border p-3.5 cursor-pointer transition-opacity overflow-hidden
          ${styles.bg} ${styles.border} ${log.isCompleted ? 'opacity-60' : 'opacity-100'}`}
      >
        {/* Left accent bar */}
        <div className={`absolute left-0 top-0 bottom-0 w-1 ${styles.accent} rounded-l-xl`} />

        {/* Check icon */}
        <motion.div
          initial={false}
          animate={log.isCompleted ? { scale: [0, 1.2, 1] } : { scale: 1 }}
          transition={{ type: 'spring', stiffness: 500, damping: 20 }}
          className="ml-1 flex-shrink-0"
        >
          {log.isCompleted ? (
            <CheckCircle2 className={`w-5 h-5 ${styles.text}`} />
          ) : (
            <Circle className="w-5 h-5 text-gray-600" />
          )}
        </motion.div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-semibold text-white truncate ${log.isCompleted ? 'line-through text-gray-500' : ''}`}>
            {log.scheduleBlock.title}
          </p>
          <div className="flex items-center gap-2 mt-1">
            <Clock className="w-3 h-3 text-gray-500 flex-shrink-0" />
            <span className="text-xs text-gray-500">
              {log.scheduleBlock.startTime} – {log.scheduleBlock.endTime}
            </span>
          </div>
        </div>

        {/* Category badge */}
        <span className={`flex-shrink-0 text-xs font-medium px-2 py-0.5 rounded-full border ${styles.badge}`}>
          {log.scheduleBlock.category}
        </span>
      </motion.div>

      <BadgeModal badge={showBadge} onClose={() => setShowBadge(null)} />
    </>
  );
}
