'use client';

import { useState } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { AnimatePresence, motion } from 'framer-motion';
import { GripVertical, Pencil, Trash2, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import type { ScheduleBlock } from '@/types';

const CATEGORY_COLORS: Record<string, string> = {
  Exercise: 'bg-green-500/20 text-green-400 border-green-500/30',
  Code:     'bg-red-500/20 text-red-400 border-red-500/30',
  Language: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  Break:    'bg-gray-500/20 text-gray-400 border-gray-500/30',
};

interface SortableBlockRowProps {
  block: ScheduleBlock;
  onEdit: (block: ScheduleBlock) => void;
  onDelete: (block: ScheduleBlock) => void;
  isLast: boolean;
}

function SortableBlockRow({ block, onEdit, onDelete, isLast }: SortableBlockRowProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: block.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 10 : undefined,
  };

  return (
    <div ref={setNodeRef} style={style}>
      <motion.div
        layout
        className={`flex items-center gap-3 px-3 py-3 rounded-xl border transition-colors ${
          isDragging
            ? 'bg-indigo-500/10 border-indigo-500/40 shadow-lg'
            : 'bg-gray-800/50 border-gray-700/50 hover:border-gray-600'
        }`}
      >
        {/* Drag handle */}
        <button
          {...attributes}
          {...listeners}
          className="text-gray-600 hover:text-gray-400 cursor-grab active:cursor-grabbing p-1 rounded transition-colors shrink-0"
          aria-label="Drag to reorder"
        >
          <GripVertical className="w-4 h-4" />
        </button>

        {/* Time */}
        <span className="text-xs text-gray-400 font-mono shrink-0 w-20">
          {block.startTime}–{block.endTime}
        </span>

        {/* Title */}
        <span className="text-sm text-white flex-1 truncate">{block.title}</span>

        {/* Category badge */}
        <span
          className={`text-xs font-semibold px-2 py-0.5 rounded-full border shrink-0 ${
            CATEGORY_COLORS[block.category] ?? 'bg-gray-700 text-gray-300 border-gray-600'
          }`}
        >
          {block.category}
        </span>

        {/* Actions */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => onEdit(block)}
            className="p-1.5 text-gray-500 hover:text-indigo-400 hover:bg-indigo-500/10 rounded-lg transition-colors"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setConfirmDelete(true)}
            className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </motion.div>

      {/* Inline delete confirmation */}
      <AnimatePresence>
        {confirmDelete && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="flex items-center gap-3 px-3 py-2.5 bg-red-900/20 border border-red-500/30 rounded-xl mt-1">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
              <p className="text-xs text-red-300 flex-1">
                Delete &apos;{block.title}&apos;?{isLast ? ' (Cannot delete last block)' : ' This cannot be undone.'}
              </p>
              <button
                onClick={() => setConfirmDelete(false)}
                className="text-xs text-gray-400 hover:text-white px-2 py-1 rounded-lg hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
              {!isLast && (
                <button
                  onClick={() => {
                    setConfirmDelete(false);
                    onDelete(block);
                  }}
                  className="text-xs text-red-400 hover:text-red-300 px-2 py-1 rounded-lg hover:bg-red-500/10 transition-colors font-semibold"
                >
                  Delete
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface DragDropBlockListProps {
  blocks: ScheduleBlock[];
  onEdit: (block: ScheduleBlock) => void;
  onDelete: (block: ScheduleBlock) => void;
  onReorder: (items: { blockId: string; sortOrder: number }[]) => Promise<void>;
}

export function DragDropBlockList({ blocks, onEdit, onDelete, onReorder }: DragDropBlockListProps) {
  const [localBlocks, setLocalBlocks] = useState(blocks);

  // Sync with external blocks changes
  if (blocks.length !== localBlocks.length ||
      blocks.some((b, i) => b.id !== localBlocks[i]?.id || b.sortOrder !== localBlocks[i]?.sortOrder)) {
    setLocalBlocks(blocks);
  }

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = localBlocks.findIndex((b) => b.id === active.id);
    const newIndex = localBlocks.findIndex((b) => b.id === over.id);
    const reordered = arrayMove(localBlocks, oldIndex, newIndex);

    // Optimistic update
    setLocalBlocks(reordered);

    const items = reordered.map((b, i) => ({ blockId: b.id, sortOrder: i }));
    try {
      await onReorder(items);
      toast.success('Reorder saved');
    } catch {
      // Revert on failure
      setLocalBlocks(blocks);
      toast.error('Failed to save reorder');
    }
  };

  if (localBlocks.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p className="text-sm">No blocks yet.</p>
        <p className="text-xs mt-1">Add your first block below.</p>
      </div>
    );
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={localBlocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-1.5">
          {localBlocks.map((block) => (
            <SortableBlockRow
              key={block.id}
              block={block}
              onEdit={onEdit}
              onDelete={onDelete}
              isLast={localBlocks.length === 1}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
