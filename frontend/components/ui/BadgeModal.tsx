'use client';

import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Badge } from '@/types';

interface BadgeModalProps {
  badge: Badge | null;
  onClose: () => void;
}

export function BadgeModal({ badge, onClose }: BadgeModalProps) {
  useEffect(() => {
    if (badge) {
      const timer = setTimeout(onClose, 3000);
      return () => clearTimeout(timer);
    }
  }, [badge, onClose]);

  return (
    <AnimatePresence>
      {badge && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/60"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.5, opacity: 0, y: 50 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.5, opacity: 0, y: 50 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            className="bg-gray-900 border border-yellow-500/50 rounded-2xl p-8 text-center max-w-sm mx-4 shadow-2xl shadow-yellow-500/20"
            onClick={(e) => e.stopPropagation()}
          >
            <motion.div
              animate={{ scale: [1, 1.2, 1], rotate: [0, -10, 10, 0] }}
              transition={{ duration: 0.6, repeat: 2, repeatType: 'loop' }}
              className="text-7xl mb-4"
            >
              {badge.iconEmoji}
            </motion.div>
            <div className="text-yellow-400 text-xs font-bold uppercase tracking-widest mb-2">
              Badge Unlocked!
            </div>
            <h2 className="text-white text-2xl font-bold mb-2">{badge.name}</h2>
            <p className="text-gray-400 text-sm">{badge.description}</p>
            <motion.div
              className="mt-6 w-full bg-yellow-500/10 border border-yellow-500/30 rounded-lg py-2 text-yellow-400 text-xs"
              animate={{ opacity: [1, 0.5, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              Tap anywhere to dismiss
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
