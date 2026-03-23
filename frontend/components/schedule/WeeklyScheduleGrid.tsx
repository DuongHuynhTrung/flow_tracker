'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import type { ScheduleTemplate, WeeklyScheduleDay } from '@/types';

const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0]; // Mon → Sun

interface WeeklyScheduleGridProps {
  weeklySchedule: WeeklyScheduleDay[];
  templates: ScheduleTemplate[];
  onUpdate: (dayOfWeek: number, templateId: string | null) => Promise<void>;
}

export function WeeklyScheduleGrid({ weeklySchedule, templates, onUpdate }: WeeklyScheduleGridProps) {
  const [updatingDay, setUpdatingDay] = useState<number | null>(null);
  const todayDow = new Date().getDay();

  const sorted = DAY_ORDER.map((dow) => weeklySchedule.find((d) => d.dayOfWeek === dow)).filter(Boolean) as WeeklyScheduleDay[];

  const handleChange = async (dayOfWeek: number, templateId: string | null) => {
    setUpdatingDay(dayOfWeek);
    try {
      await onUpdate(dayOfWeek, templateId);
    } finally {
      setUpdatingDay(null);
    }
  };

  return (
    <div className="grid grid-cols-7 gap-2">
      {sorted.map((day) => {
        const isToday = day.dayOfWeek === todayDow;
        return (
          <div
            key={day.dayOfWeek}
            className={`flex flex-col gap-2 p-3 rounded-xl border transition-colors ${
              isToday
                ? 'border-indigo-500/50 bg-indigo-500/5 ring-1 ring-indigo-500/20'
                : 'border-gray-800 bg-gray-900/50'
            }`}
          >
            <div className="text-center">
              <p className={`text-xs font-bold uppercase tracking-wide ${isToday ? 'text-indigo-400' : 'text-gray-400'}`}>
                {day.dayName.slice(0, 3)}
              </p>
              {isToday && (
                <span className="text-xs text-indigo-400 font-medium">Today</span>
              )}
            </div>

            {/* Current template */}
            {day.templateColor ? (
              <div className="flex items-center gap-1.5 min-w-0">
                <div
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: day.templateColor }}
                />
                <span className="text-xs text-gray-300 truncate leading-tight">{day.templateName}</span>
              </div>
            ) : (
              <span className="text-xs text-gray-600 italic">Rest Day</span>
            )}

            {/* Dropdown */}
            <select
              value={day.templateId ?? ''}
              onChange={(e) => handleChange(day.dayOfWeek, e.target.value || null)}
              disabled={updatingDay === day.dayOfWeek}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-1.5 py-1 text-xs text-gray-300 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:opacity-50 transition-colors"
            >
              <option value="">Rest Day</option>
              {templates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
        );
      })}
    </div>
  );
}
