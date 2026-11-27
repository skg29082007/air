import React from 'react';
import { ArrowRight, Users, Train, Zap, Lightbulb, Flame, Recycle, Package, Leaf } from 'lucide-react';
import { SustainableAlternative } from '../../types';
import GlassCard from '../ui/GlassCard';
import Badge from '../ui/Badge';

interface AlternativeCardProps {
  alternative: SustainableAlternative;
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  users: Users,
  train: Train,
  zap: Zap,
  lightbulb: Lightbulb,
  flame: Flame,
  recycle: Recycle,
  package: Package,
};

export const AlternativeCard: React.FC<AlternativeCardProps> = ({ alternative }) => {
  const Icon = iconMap[alternative.icon] || Leaf;

  return (
    <GlassCard hover className="flex flex-col justify-between gap-4">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center">
            <Icon className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="flex items-center gap-1.5">
            <Badge variant="info">{alternative.category}</Badge>
            <Badge
              variant={
                alternative.difficulty === 'easy'
                  ? 'success'
                  : alternative.difficulty === 'moderate'
                  ? 'warning'
                  : 'danger'
              }
            >
              {alternative.difficulty}
            </Badge>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-1.5">
          <div className="text-xs text-slate-500 dark:text-slate-400 line-through">
            {alternative.currentActivity}
          </div>
          <div className="flex items-center gap-2 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
            <ArrowRight className="w-4 h-4 shrink-0" />
            <span>{alternative.alternative}</span>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {alternative.reason}
        </p>
      </div>

      <div className="pt-2 border-t border-slate-200 dark:border-white/10 text-xs font-medium text-cyan-600 dark:text-cyan-400">
        Expected Effect: {alternative.emissionReduction}
      </div>
    </GlassCard>
  );
};

export default AlternativeCard;
