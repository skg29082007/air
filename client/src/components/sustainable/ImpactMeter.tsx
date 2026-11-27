import React, { useMemo } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { Leaf } from 'lucide-react';
import { SustainableAlternative } from '../../types';
import GlassCard from '../ui/GlassCard';

interface ImpactMeterProps {
  alternatives: SustainableAlternative[];
}

const COLORS = ['#10b981', '#06b6d4', '#8b5cf6', '#f59e0b'];

export const ImpactMeter: React.FC<ImpactMeterProps> = ({ alternatives }) => {
  const categoryData = useMemo(() => {
    const counts = new Map<string, number>();
    alternatives.forEach((a) => {
      counts.set(a.category, (counts.get(a.category) || 0) + 1);
    });
    return Array.from(counts.entries()).map(([name, value]) => ({ name, value }));
  }, [alternatives]);

  const easyCount = alternatives.filter((a) => a.difficulty === 'easy').length;

  return (
    <GlassCard className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
      <div className="md:col-span-2 space-y-2">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400">
          <Leaf className="w-4 h-4" /> Household Sustainability Overview
        </div>
        <h3 className="text-xl font-bold text-slate-900 dark:text-white">
          {alternatives.length} High-Leverage Habits Across {categoryData.length} Categories
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {easyCount} of these switches are <strong>easy immediate swaps</strong> that lower urban PM2.5, NO₂, and household energy waste without major lifestyle disruption.
        </p>
      </div>

      <div className="h-44 w-full" role="img" aria-label="Pie chart breaking down sustainable alternatives by category">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={categoryData}
              dataKey="value"
              nameKey="name"
              innerRadius={38}
              outerRadius={64}
              paddingAngle={4}
            >
              {categoryData.map((_entry, index) => (
                <Cell key={index} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: '#0b0b1f',
                borderColor: 'rgba(255,255,255,0.12)',
                borderRadius: '12px',
                color: '#f8fafc',
                fontSize: '12px',
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </GlassCard>
  );
};

export default ImpactMeter;
