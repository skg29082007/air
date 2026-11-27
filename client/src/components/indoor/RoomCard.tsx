import React, { useState } from 'react';
import {
  Wind,
  Shield,
  Filter,
  Flame,
  Sparkles,
  Wrench,
  Home,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { IndoorTip } from '../../types';
import GlassCard from '../ui/GlassCard';
import Badge from '../ui/Badge';

interface RoomCardProps {
  tip: IndoorTip;
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  wind: Wind,
  shield: Shield,
  filter: Filter,
  flame: Flame,
  sparkles: Sparkles,
  wrench: Wrench,
  home: Home,
};

export const RoomCard: React.FC<RoomCardProps> = ({ tip }) => {
  const [expanded, setExpanded] = useState(false);
  const Icon = iconMap[tip.icon] || Wind;

  return (
    <GlassCard className="flex flex-col justify-between gap-4">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center shrink-0">
            <Icon className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="flex items-center gap-1.5">
            <Badge variant="neutral">{tip.category}</Badge>
            <Badge
              variant={
                tip.priority === 'high'
                  ? 'danger'
                  : tip.priority === 'medium'
                  ? 'warning'
                  : 'success'
              }
            >
              {tip.priority}
            </Badge>
          </div>
        </div>

        <h3 className="text-base font-semibold text-slate-900 dark:text-white">
          {tip.title}
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {tip.description}
        </p>
      </div>

      <div className="pt-2 border-t border-slate-200 dark:border-white/10">
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((v) => !v)}
          className="w-full flex items-center justify-between text-xs font-medium text-emerald-500 hover:text-emerald-400 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded"
        >
          <span>Purpose & Expected Benefit</span>
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {expanded && (
          <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {tip.benefit}
          </p>
        )}
      </div>
    </GlassCard>
  );
};

export default RoomCard;
