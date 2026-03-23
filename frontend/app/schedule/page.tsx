'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Calendar, LayoutGrid } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppStore } from '@/store/useAppStore';
import { TemplateCard } from '@/components/schedule/TemplateCard';
import { TemplateFormModal } from '@/components/schedule/TemplateFormModal';
import { WeeklyScheduleGrid } from '@/components/schedule/WeeklyScheduleGrid';
import type { CreateTemplateRequest, ScheduleTemplate, UpdateTemplateRequest } from '@/types';

export default function SchedulePage() {
  const router = useRouter();
  const {
    templates,
    weeklySchedule,
    templatesLoading,
    fetchTemplates,
    fetchWeeklySchedule,
    createTemplate,
    updateTemplate,
    deleteTemplate,
    duplicateTemplate,
    setDefaultTemplate,
    updateWeeklySchedule,
  } = useAppStore();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<ScheduleTemplate | null>(null);
  const [deletingTemplate, setDeletingTemplate] = useState<ScheduleTemplate | null>(null);

  useEffect(() => {
    fetchTemplates();
    fetchWeeklySchedule();
  }, []);

  const handleCreate = async (data: CreateTemplateRequest | UpdateTemplateRequest) => {
    try {
      await createTemplate(data as CreateTemplateRequest);
      toast.success('Template created ✓');
    } catch {
      toast.error('Failed to create template');
      throw new Error();
    }
  };

  const handleUpdate = async (data: CreateTemplateRequest | UpdateTemplateRequest) => {
    if (!editingTemplate) return;
    try {
      await updateTemplate(editingTemplate.id, data as UpdateTemplateRequest);
      toast.success('Template saved ✓');
    } catch {
      toast.error('Failed to save template');
      throw new Error();
    }
  };

  const handleDelete = async (template: ScheduleTemplate) => {
    try {
      await deleteTemplate(template.id);
      setDeletingTemplate(null);
      toast.success('Template deleted');
    } catch {
      toast.error('Failed to delete template');
    }
  };

  const handleDuplicate = async (id: string) => {
    try {
      await duplicateTemplate(id);
      toast.success('Template duplicated ✓');
    } catch {
      toast.error('Failed to duplicate template');
    }
  };

  const handleSetDefault = async (id: string) => {
    try {
      await setDefaultTemplate(id);
      toast.success('Default template updated ✓');
    } catch {
      toast.error('Failed to set default');
    }
  };

  const handleWeeklyUpdate = async (dayOfWeek: number, templateId: string | null) => {
    try {
      await updateWeeklySchedule({ dayOfWeek, templateId });
      toast.success('Schedule updated ✓');
    } catch {
      toast.error('Failed to update schedule');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">Schedule Manager</h1>
          <p className="text-gray-400 text-sm mt-0.5">Create templates and assign them to days of the week</p>
        </div>
        <button
          onClick={() => { setEditingTemplate(null); setModalOpen(true); }}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold text-sm transition-colors shadow-lg shadow-indigo-500/20"
        >
          <Plus className="w-4 h-4" />
          New Template
        </button>
      </div>

      {/* Weekly Overview */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="w-5 h-5 text-indigo-400" />
          <h2 className="text-base font-bold text-white">Weekly Overview</h2>
        </div>

        {weeklySchedule.length > 0 ? (
          <WeeklyScheduleGrid
            weeklySchedule={weeklySchedule}
            templates={templates}
            onUpdate={handleWeeklyUpdate}
          />
        ) : (
          <div className="bg-gray-900/50 border border-gray-800 rounded-2xl p-6 text-center text-gray-500 text-sm animate-pulse">
            Loading weekly schedule…
          </div>
        )}
      </section>

      {/* Templates */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <LayoutGrid className="w-5 h-5 text-indigo-400" />
          <h2 className="text-base font-bold text-white">
            My Templates
            {templates.length > 0 && (
              <span className="text-gray-500 font-normal ml-2">({templates.length})</span>
            )}
          </h2>
        </div>

        {templatesLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2].map((i) => (
              <div key={i} className="bg-gray-900/50 border border-gray-800 rounded-2xl p-5 animate-pulse h-36" />
            ))}
          </div>
        ) : templates.length === 0 ? (
          <div className="bg-gray-900/50 border border-gray-800 border-dashed rounded-2xl p-12 text-center">
            <LayoutGrid className="w-10 h-10 text-gray-700 mx-auto mb-3" />
            <p className="text-gray-400 font-medium">No templates yet</p>
            <p className="text-gray-600 text-sm mt-1">Create your first schedule template to get started</p>
            <button
              onClick={() => { setEditingTemplate(null); setModalOpen(true); }}
              className="mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-semibold transition-colors"
            >
              Create your first template →
            </button>
          </div>
        ) : (
          <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <AnimatePresence mode="popLayout">
              {templates.map((template) => (
                <TemplateCard
                  key={template.id}
                  template={template}
                  onEdit={(t) => { setEditingTemplate(t); setModalOpen(true); }}
                  onDelete={setDeletingTemplate}
                  onDuplicate={handleDuplicate}
                  onSetDefault={handleSetDefault}
                  onClick={(id) => router.push(`/schedule/${id}`)}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </section>

      {/* Create / Edit Modal */}
      <TemplateFormModal
        open={modalOpen}
        template={editingTemplate}
        onClose={() => { setModalOpen(false); setEditingTemplate(null); }}
        onSubmit={editingTemplate ? handleUpdate : handleCreate}
      />

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deletingTemplate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setDeletingTemplate(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-gray-900 border border-gray-800 rounded-2xl p-6 w-full max-w-sm shadow-2xl"
            >
              <h3 className="font-bold text-white mb-2">Delete Template?</h3>
              <p className="text-gray-400 text-sm mb-5">
                Delete &quot;{deletingTemplate.name}&quot;? This will also remove all its blocks and cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setDeletingTemplate(null)}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-gray-700 text-gray-300 hover:text-white hover:bg-gray-800 transition-colors text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDelete(deletingTemplate)}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold text-sm transition-colors"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
