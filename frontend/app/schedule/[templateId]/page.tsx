'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Star, Edit2, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppStore } from '@/store/useAppStore';
import { getTemplateById } from '@/lib/api';
import { DragDropBlockList } from '@/components/schedule/DragDropBlockList';
import { BlockFormModal } from '@/components/schedule/BlockFormModal';
import type { CreateBlockRequest, Period, ScheduleBlock, ScheduleTemplate, UpdateBlockRequest } from '@/types';

type PeriodKey = Period;

function groupByPeriod(blocks: ScheduleBlock[]): Record<PeriodKey, ScheduleBlock[]> {
  return {
    Morning: blocks.filter((b) => b.period === 'Morning'),
    Afternoon: blocks.filter((b) => b.period === 'Afternoon'),
    Evening: blocks.filter((b) => b.period === 'Evening'),
  };
}

const PERIOD_ICONS: Record<PeriodKey, string> = {
  Morning: '🌅',
  Afternoon: '☀️',
  Evening: '🌙',
};

export default function TemplateDetailPage({ params }: { params: Promise<{ templateId: string }> }) {
  const { templateId } = use(params);
  const router = useRouter();
  const {
    setDefaultTemplate,
    createBlock,
    updateBlock,
    deleteBlock,
    reorderBlocks,
  } = useAppStore();

  const [template, setTemplate] = useState<ScheduleTemplate | null>(null);
  const [loading, setLoading] = useState(true);
  const [blockModalOpen, setBlockModalOpen] = useState(false);
  const [editingBlock, setEditingBlock] = useState<ScheduleBlock | null>(null);

  const loadTemplate = async () => {
    try {
      const t = await getTemplateById(templateId);
      setTemplate(t);
    } catch {
      toast.error('Failed to load template');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTemplate();
  }, [templateId]);

  const handleSetDefault = async () => {
    if (!template) return;
    try {
      await setDefaultTemplate(template.id);
      setTemplate((prev) => prev ? { ...prev, isDefault: true } : prev);
      toast.success('Default template updated ✓');
    } catch {
      toast.error('Failed to set default');
    }
  };

  const handleCreateBlock = async (data: CreateBlockRequest | UpdateBlockRequest) => {
    try {
      await createBlock(templateId, data as CreateBlockRequest);
      await loadTemplate();
      toast.success('Block added ✓');
    } catch {
      toast.error('Failed to add block');
      throw new Error();
    }
  };

  const handleUpdateBlock = async (data: CreateBlockRequest | UpdateBlockRequest) => {
    if (!editingBlock) return;
    try {
      await updateBlock(editingBlock.id, data as UpdateBlockRequest);
      await loadTemplate();
      toast.success('Block saved ✓');
    } catch {
      toast.error('Failed to save block');
      throw new Error();
    }
  };

  const handleDeleteBlock = async (block: ScheduleBlock) => {
    try {
      await deleteBlock(block.id);
      await loadTemplate();
      toast.success('Block deleted');
    } catch {
      toast.error('Failed to delete block');
    }
  };

  const handleReorder = async (items: { blockId: string; sortOrder: number }[]) => {
    await reorderBlocks(items);
    await loadTemplate();
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-6 space-y-4 animate-pulse">
        <div className="h-8 bg-gray-800 rounded w-1/3" />
        <div className="h-4 bg-gray-800 rounded w-1/2" />
        <div className="space-y-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-14 bg-gray-800 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!template) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center">
        <p className="text-gray-400">Template not found.</p>
        <button onClick={() => router.push('/schedule')} className="mt-4 text-indigo-400 hover:text-indigo-300 text-sm">
          ← Back to Schedule Manager
        </button>
      </div>
    );
  }

  const grouped = groupByPeriod(template.blocks);
  const totalBlocks = template.blocks.length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6"
    >
      {/* Header */}
      <div>
        <button
          onClick={() => router.push('/schedule')}
          className="flex items-center gap-1.5 text-gray-400 hover:text-white text-sm mb-4 transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          Back to Schedule Manager
        </button>

        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* Color dot */}
            <div
              className="w-5 h-5 rounded-full shrink-0 ring-2 ring-gray-700 mt-0.5"
              style={{ backgroundColor: template.colorTheme }}
            />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black text-white">{template.name}</h1>
                {template.isDefault && (
                  <span className="flex items-center gap-1 text-xs font-semibold text-amber-400 bg-amber-400/10 border border-amber-400/30 rounded-full px-2 py-0.5">
                    <Star className="w-3 h-3 fill-amber-400" />
                    Default
                  </span>
                )}
              </div>
              {template.description && (
                <p className="text-gray-400 text-sm mt-0.5">{template.description}</p>
              )}
              <p className="text-gray-500 text-xs mt-1">
                {totalBlocks} {totalBlocks === 1 ? 'block' : 'blocks'}
              </p>
            </div>
          </div>

          <div className="flex gap-2 shrink-0">
            {!template.isDefault && (
              <button
                onClick={handleSetDefault}
                className="flex items-center gap-1.5 px-3 py-2 bg-amber-500/10 border border-amber-500/30 text-amber-400 hover:bg-amber-500/20 rounded-xl text-sm font-medium transition-colors"
              >
                <Star className="w-4 h-4" />
                Set Default
              </button>
            )}
            <button
              onClick={() => { setEditingBlock(null); setBlockModalOpen(true); }}
              className="flex items-center gap-1.5 px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-semibold transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Block
            </button>
          </div>
        </div>
      </div>

      {/* Block sections grouped by period */}
      {totalBlocks === 0 ? (
        <div className="text-center py-12 bg-gray-900/50 border border-gray-800 border-dashed rounded-2xl">
          <p className="text-gray-400 font-medium">No blocks yet</p>
          <p className="text-gray-600 text-sm mt-1">Add your first block to this template</p>
          <button
            onClick={() => { setEditingBlock(null); setBlockModalOpen(true); }}
            className="mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-semibold transition-colors"
          >
            + Add your first block
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {(['Morning', 'Afternoon', 'Evening'] as PeriodKey[]).map((period) => {
            const periodBlocks = grouped[period];
            if (periodBlocks.length === 0) return null;
            return (
              <motion.section
                key={period}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-base">{PERIOD_ICONS[period]}</span>
                  <h2 className="text-sm font-bold text-gray-300 uppercase tracking-wide">{period}</h2>
                  <span className="text-xs text-gray-500">({periodBlocks.length} {periodBlocks.length === 1 ? 'block' : 'blocks'})</span>
                  <div className="flex-1 h-px bg-gray-800" />
                </div>

                <DragDropBlockList
                  blocks={periodBlocks}
                  onEdit={(block) => { setEditingBlock(block); setBlockModalOpen(true); }}
                  onDelete={handleDeleteBlock}
                  onReorder={handleReorder}
                />
              </motion.section>
            );
          })}
        </div>
      )}

      {/* Block Form Modal */}
      <BlockFormModal
        open={blockModalOpen}
        templateId={templateId}
        block={editingBlock}
        onClose={() => { setBlockModalOpen(false); setEditingBlock(null); }}
        onSubmit={editingBlock ? handleUpdateBlock : handleCreateBlock}
      />
    </motion.div>
  );
}
