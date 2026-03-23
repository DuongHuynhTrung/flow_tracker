'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import type { WeeklyAnalytics } from '@/types';

interface PeriodDonutChartProps {
  data: WeeklyAnalytics[];
}

const COLORS = ['#3b82f6', '#f97316', '#8b5cf6'];
const PERIODS = ['Morning', 'Afternoon', 'Evening'];

export function PeriodDonutChart({ data }: PeriodDonutChartProps) {
  const avg = (key: keyof WeeklyAnalytics) => {
    if (!data.length) return 0;
    return Math.round(data.reduce((sum, d) => sum + (d[key] as number), 0) / data.length);
  };

  const chartData = [
    { name: 'Morning', value: avg('morningCompletion') },
    { name: 'Afternoon', value: avg('afternoonCompletion') },
    { name: 'Evening', value: avg('eveningCompletion') },
  ];

  const totalAvg = Math.round(chartData.reduce((sum, d) => sum + d.value, 0) / 3);

  return (
    <div className="bg-gray-900/80 border border-gray-800 rounded-2xl p-5">
      <h3 className="text-white font-bold mb-4">Avg Completion by Period</h3>
      <div className="relative">
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={85}
              paddingAngle={3}
              dataKey="value"
            >
              {chartData.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: 8 }}
              formatter={(value) => [`${value}%`]}
            />
          </PieChart>
        </ResponsiveContainer>
        {/* Center label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-2xl font-black text-white">{totalAvg}%</span>
          <span className="text-xs text-gray-400">avg</span>
        </div>
      </div>
      {/* Legend */}
      <div className="flex justify-center gap-4 mt-2">
        {chartData.map((entry, i) => (
          <div key={entry.name} className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i] }} />
            <span className="text-xs text-gray-400">{entry.name} <span className="text-white font-semibold">{entry.value}%</span></span>
          </div>
        ))}
      </div>
    </div>
  );
}
