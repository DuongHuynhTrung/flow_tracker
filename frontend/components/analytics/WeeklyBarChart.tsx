'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { format, parseISO } from 'date-fns';
import type { WeeklyAnalytics } from '@/types';

interface WeeklyBarChartProps {
  data: WeeklyAnalytics[];
}

export function WeeklyBarChart({ data }: WeeklyBarChartProps) {
  const chartData = data.map((d) => ({
    day: format(parseISO(d.date), 'EEE'),
    Morning: Math.round(d.morningCompletion),
    Afternoon: Math.round(d.afternoonCompletion),
    Evening: Math.round(d.eveningCompletion),
  }));

  return (
    <div className="bg-gray-900/80 border border-gray-800 rounded-2xl p-5">
      <h3 className="text-white font-bold mb-4">Weekly Completion</h3>
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
          <XAxis dataKey="day" stroke="#6b7280" tick={{ fontSize: 12 }} />
          <YAxis stroke="#6b7280" tick={{ fontSize: 12 }} domain={[0, 100]} unit="%" />
          <Tooltip
            contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: 8 }}
            labelStyle={{ color: '#f9fafb' }}
            itemStyle={{ color: '#d1d5db' }}
            formatter={(value) => [`${value}%`]}
          />
          <Legend wrapperStyle={{ fontSize: 12, color: '#9ca3af' }} />
          <Bar dataKey="Morning" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={28} />
          <Bar dataKey="Afternoon" fill="#f97316" radius={[4, 4, 0, 0]} maxBarSize={28} />
          <Bar dataKey="Evening" fill="#8b5cf6" radius={[4, 4, 0, 0]} maxBarSize={28} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
