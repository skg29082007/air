import React from 'react';
import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';
import { RoutineItem } from '../../types';
import GlassCard from '../ui/GlassCard';

interface TimeBlockProps {
  item: RoutineItem;
  index: number;
}

export const TimeBlock: React.FC<TimeBlockProps> = ({ item, index }) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.25, delay: index * 0.06 }}
      className="relative pl-6 border-l-2 border-emerald-500/30 pb-4 last:pb-0"
    >
      <span className="absolute -left-[7px] top-1.5 w-3 h-3 rounded-full bg-emerald-400 ring-4 ring-slate-50 dark:ring-navy-950" />
      <GlassCard className="p-4 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-mono text-emerald-500">
            <Clock className="w-3.5 h-3.5" />
            {item.time}
          </span>
        </div>
        <h4 className="font-semibold text-sm sm:text-base text-slate-900 dark:text-white">
          {item.activity}
        </h4>
        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          {item.recommendation}
        </p>
        <div className="text-xs text-cyan-600 dark:text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 rounded-lg px-3 py-1.5">
          AQI Insight: {item.aqiConsideration}
        </div>
      </GlassCard>
    </motion.div>
  );
};

export default TimeBlock;
