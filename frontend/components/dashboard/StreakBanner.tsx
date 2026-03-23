'use client';

import { Flame, Trophy } from 'lucide-react';
import { useStreak } from '@/hooks/useStreak';

export function StreakBanner() {
  const { streak, badges } = useStreak();

  return (
    <div className="bg-gray-900/80 border border-gray-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
      {/* Streak info */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Flame className="w-6 h-6 text-orange-400" />
          <div>
            <div className="text-2xl font-black text-white">
              {streak?.currentStreak ?? 0}
              <span className="text-sm font-normal text-gray-400 ml-1">day streak</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-sm text-gray-400">
          <Trophy className="w-4 h-4 text-yellow-400" />
          <span>Best: <span className="text-white font-bold">{streak?.longestStreak ?? 0}</span> days</span>
        </div>
      </div>

      {/* Badges */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-500 mr-1">Badges:</span>
        {badges.map((badge) => (
          <div key={badge.id} className="relative group">
            <span
              className={`text-2xl cursor-default select-none transition-all ${
                badge.isUnlocked ? 'grayscale-0' : 'grayscale opacity-30'
              }`}
              title={badge.name}
            >
              {badge.isUnlocked ? badge.iconEmoji : '🔒'}
            </span>
            {/* Tooltip */}
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-10 pointer-events-none">
              <div className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-xs text-white whitespace-nowrap shadow-xl">
                <div className="font-bold">{badge.iconEmoji} {badge.name}</div>
                <div className="text-gray-400">{badge.description}</div>
                {!badge.isUnlocked && (
                  <div className="text-orange-400 mt-1">Reach {badge.requiredStreak} day streak to unlock</div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
