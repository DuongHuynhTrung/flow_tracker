'use client';

import { motion } from 'framer-motion';
import { Star, Copy, Trash2, Edit2, Check } from 'lucide-react';
import type { ScheduleTemplate } from '@/types';

interface TemplateCardProps {
  template: ScheduleTemplate;
  onEdit: (template: ScheduleTemplate) => void;
  onDelete: (template: ScheduleTemplate) => void;
  onDuplicate: (id: string) => void;
  onSetDefault: (id: string) => void;
  onClick: (id: string) => void;
}

export function TemplateCard({
  template,
  onEdit,
  onDelete,
  onDuplicate,
  onSetDefault,
  onClick,
}: TemplateCardProps) {
  return (
    <motion.div
      layout
      whileHover={{ y: -4, boxShadow: '0 8px 30px rgba(0,0,0,0.3)' }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className="relative bg-gray-900 border border-gray-800 rounded-2xl p-5 cursor-pointer group"
      onClick={() => onClick(template.id)}
    >
      {/* Color accent bar */}
      <div
        className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl"
        style={{ backgroundColor: template.colorTheme }}
      />

      <div className="flex items-start justify-between gap-2 mt-1">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-bold text-white text-base truncate">{template.name}</h3>
            {template.isDefault && (
              <span className="flex items-center gap-1 text-xs font-semibold text-amber-400 bg-amber-400/10 border border-amber-400/30 rounded-full px-2 py-0.5 shrink-0">
                <Star className="w-3 h-3 fill-amber-400" />
                Default
              </span>
            )}
          </div>
          {template.description && (
            <p className="text-gray-400 text-xs mt-1 line-clamp-2">{template.description}</p>
          )}
        </div>

        {/* Color dot */}
        <div
          className="w-4 h-4 rounded-full shrink-0 mt-0.5 ring-2 ring-gray-700"
          style={{ backgroundColor: template.colorTheme }}
        />
      </div>

      <div className="mt-3 flex items-center justify-between">
        <span className="text-sm text-gray-400">
          <span className="text-white font-semibold">{template.blockCount}</span>{' '}
          {template.blockCount === 1 ? 'block' : 'blocks'}
        </span>
      </div>

      {/* Action buttons — appear on hover */}
      <div
        className="mt-3 pt-3 border-t border-gray-800 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={() => onEdit(template)}
          className="flex items-center gap-1 text-xs text-gray-400 hover:text-white px-2 py-1 rounded-lg hover:bg-gray-800 transition-colors"
        >
          <Edit2 className="w-3.5 h-3.5" />
          Edit
        </button>

        <button
          onClick={() => onDuplicate(template.id)}
          className="flex items-center gap-1 text-xs text-gray-400 hover:text-white px-2 py-1 rounded-lg hover:bg-gray-800 transition-colors"
        >
          <Copy className="w-3.5 h-3.5" />
          Copy
        </button>

        {!template.isDefault && (
          <button
            onClick={() => onSetDefault(template.id)}
            className="flex items-center gap-1 text-xs text-gray-400 hover:text-amber-400 px-2 py-1 rounded-lg hover:bg-amber-400/10 transition-colors"
          >
            <Check className="w-3.5 h-3.5" />
            Set Default
          </button>
        )}

        <button
          onClick={() => onDelete(template)}
          className="flex items-center gap-1 text-xs text-gray-400 hover:text-red-400 px-2 py-1 rounded-lg hover:bg-red-400/10 transition-colors ml-auto"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Delete
        </button>
      </div>
    </motion.div>
  );
}
