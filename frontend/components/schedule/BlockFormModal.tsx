'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import type { Category, CreateBlockRequest, Period, ScheduleBlock, UpdateBlockRequest } from '@/types';

const CATEGORIES: { value: Category; label: string; color: string }[] = [
  { value: 'Exercise', label: 'Exercise', color: 'bg-green-500/20 text-green-400 border-green-500/30' },
  { value: 'Code',     label: 'Code',     color: 'bg-red-500/20 text-red-400 border-red-500/30' },
  { value: 'Language', label: 'Language', color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' },
  { value: 'Break',    label: 'Break',    color: 'bg-gray-500/20 text-gray-400 border-gray-500/30' },
];

function calcPeriod(time: string): Period {
  const [h] = time.split(':').map(Number);
  if (h >= 5 && h < 12) return 'Morning';
  if (h >= 12 && h < 18) return 'Afternoon';
  return 'Evening';
}

interface BlockFormModalProps {
  open: boolean;
  templateId: string;
  block?: ScheduleBlock | null;
  onClose: () => void;
  onSubmit: (data: CreateBlockRequest | UpdateBlockRequest) => Promise<void>;
}

export function BlockFormModal({ open, templateId, block, onClose, onSubmit }: BlockFormModalProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Category>('Code');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [period, setPeriod] = useState<Period>('Morning');
  const [notes, setNotes] = useState('');
  const [periodOverridden, setPeriodOverridden] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setTitle(block?.title ?? '');
      setCategory((block?.category as Category) ?? 'Code');
      setStartTime(block?.startTime ?? '09:00');
      setEndTime(block?.endTime ?? '10:00');
      setPeriod((block?.period as Period) ?? 'Morning');
      setNotes(block?.notes ?? '');
      setPeriodOverridden(false);
      setErrors({});
    }
  }, [open, block]);

  // Auto-calculate period from startTime unless overridden
  useEffect(() => {
    if (!periodOverridden) {
      setPeriod(calcPeriod(startTime));
    }
  }, [startTime, periodOverridden]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!title.trim()) e.title = 'Title is required';
    else if (title.trim().length < 2) e.title = 'Title must be at least 2 characters';
    if (startTime >= endTime) e.endTime = 'End time must be after start time';
    return e;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    try {
      const data: CreateBlockRequest | UpdateBlockRequest = block
        ? { title: title.trim(), category, startTime, endTime, period, notes: notes.trim() || undefined, isTemplate: true }
        : { title: title.trim(), category, startTime, endTime, period, notes: notes.trim() || undefined, templateId, isTemplate: true };
      await onSubmit(data);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="relative bg-gray-900 border border-gray-800 rounded-2xl p-6 w-full max-w-md shadow-2xl"
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-white">
                {block ? 'Edit Block' : 'Add Block'}
              </h2>
              <button onClick={onClose} className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-gray-800 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Title <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  onBlur={() => setErrors((prev) => ({ ...prev, ...validate() }))}
                  placeholder="e.g. Deep Work - Coding"
                  className={`w-full bg-gray-800 border rounded-xl px-3 py-2.5 text-white placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors ${
                    errors.title ? 'border-red-500' : 'border-gray-700'
                  }`}
                />
                {errors.title && <p className="text-red-400 text-xs mt-1">{errors.title}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Category</label>
                <div className="flex gap-2 flex-wrap">
                  {CATEGORIES.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => setCategory(c.value)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                        category === c.value ? c.color + ' ring-1 ring-current' : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-600'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Start Time</label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">End Time</label>
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    onBlur={() => setErrors((prev) => ({ ...prev, ...validate() }))}
                    className={`w-full bg-gray-800 border rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors ${
                      errors.endTime ? 'border-red-500' : 'border-gray-700'
                    }`}
                  />
                  {errors.endTime && <p className="text-red-400 text-xs mt-1">{errors.endTime}</p>}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Period
                  <span className="text-gray-500 text-xs ml-1">(auto-calculated)</span>
                </label>
                <select
                  value={period}
                  onChange={(e) => {
                    setPeriod(e.target.value as Period);
                    setPeriodOverridden(true);
                  }}
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
                >
                  <option value="Morning">Morning</option>
                  <option value="Afternoon">Afternoon</option>
                  <option value="Evening">Evening</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Notes (optional)</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any notes for this block..."
                  rows={2}
                  maxLength={500}
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2.5 text-white placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors resize-none"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-gray-700 text-gray-300 hover:text-white hover:bg-gray-800 transition-colors text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold text-sm transition-colors"
                >
                  {submitting ? 'Saving…' : block ? 'Save Changes' : 'Add Block'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
