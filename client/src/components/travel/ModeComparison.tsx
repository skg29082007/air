import React from 'react';
import { Train, Users, Footprints, Bike, Car, CheckCircle2, AlertTriangle } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import { TravelOption } from '../../types';
import GlassCard from '../ui/GlassCard';
import Badge from '../ui/Badge';

interface ModeComparisonProps {
  options: TravelOption[];
  aqi: number;
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  train: Train,
  users: Users,
  footprints: Footprints,
  bike: Bike,
  car: Car,
};

export const ModeComparison: React.FC<ModeComparisonProps> = ({ options, aqi }) => {
  const chartData = options.map((o) => ({
    name: o.mode.split(' (')[0],
    score: o.score,
  }));

  return (
    <div className="space-y-6">
      {aqi > 150 && (
        <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-4 flex items-start gap-3 text-xs sm:text-sm text-amber-700 dark:text-amber-300">
          <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <span>
            <strong>High Pollution Exposure Notice (AQI {aqi}):</strong> Walking and cycling produce zero exhaust, but elevated breathing rates near traffic significantly increase inhaled PM2.5. Enclosed low-emission transit or carpooling is prioritized.
          </span>
        </div>
      )}

      {/* Mode Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {options.map((opt) => {
          const Icon = iconMap[opt.icon] || Train;
          const scoreColor =
            opt.score >= 80
              ? 'text-emerald-400'
              : opt.score >= 55
              ? 'text-amber-400'
              : 'text-red-400';

          return (
            <GlassCard
              key={opt.mode}
              className={
                opt.isRecommended
                  ? 'border-emerald-500/50 bg-emerald-500/5 ring-1 ring-emerald-500/25'
                  : undefined
              }
            >
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-white/10 border border-slate-200 dark:border-white/10 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-slate-900 dark:text-white">
                      {opt.mode}
                    </h4>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Est. {opt.duration}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`text-xl font-bold font-mono ${scoreColor}`}>{opt.score}</div>
                  <div className="text-[10px] text-slate-500 uppercase">Score</div>
                </div>
              </div>

              {opt.isRecommended && (
                <div className="mb-3">
                  <Badge variant="success">
                    <CheckCircle2 className="w-3 h-3" /> Recommended Choice
                  </Badge>
                </div>
              )}

              <div className="space-y-2 text-xs">
                <div className="p-2.5 rounded-lg bg-slate-100/80 dark:bg-white/5">
                  <span className="text-slate-500 dark:text-slate-400 block">Emissions:</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">{opt.emissions}</span>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-100/80 dark:bg-white/5">
                  <span className="text-slate-500 dark:text-slate-400 block">Pollution Exposure:</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">{opt.exposure}</span>
                </div>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
                  {opt.recommendation}
                </p>
              </div>
            </GlassCard>
          );
        })}
      </div>

      {/* Bar Chart Comparison */}
      <GlassCard>
        <h3 className="text-base font-semibold mb-1">
          Overall Health & Sustainability Score Comparison
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
          Combines per-passenger emissions with respiratory exposure at current AQI ({aqi})
        </p>
        <div className="h-56 w-full" role="img" aria-label="Bar chart comparing health and sustainability scores across travel modes">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 5, right: 12, left: -16, bottom: 5 }}>
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
              <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={11} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0b0b1f',
                  borderColor: 'rgba(255,255,255,0.12)',
                  borderRadius: '12px',
                  color: '#f8fafc',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="score" name="Combined Score" radius={[8, 8, 0, 0]}>
                {chartData.map((entry, idx) => (
                  <Cell
                    key={idx}
                    fill={entry.score >= 80 ? '#10b981' : entry.score >= 55 ? '#f59e0b' : '#ef4444'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>
    </div>
  );
};

export default ModeComparison;
