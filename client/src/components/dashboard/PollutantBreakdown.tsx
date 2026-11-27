import React from 'react';
import { Pollutants } from '../../types';
import GlassCard from '../ui/GlassCard';

interface PollutantBreakdownProps {
  pollutants: Pollutants;
}

interface MetricConfig {
  key: keyof Pollutants;
  label: string;
  unit: string;
  who24h: number;
  maxScale: number;
}

const METRICS: MetricConfig[] = [
  { key: 'pm25', label: 'PM2.5 (Fine Particulates)', unit: 'µg/m³', who24h: 15, maxScale: 250 },
  { key: 'pm10', label: 'PM10 (Coarse Dust)', unit: 'µg/m³', who24h: 45, maxScale: 350 },
  { key: 'no2', label: 'NO₂ (Nitrogen Dioxide)', unit: 'µg/m³', who24h: 25, maxScale: 200 },
  { key: 'o3', label: 'O₃ (Ground Ozone)', unit: 'µg/m³', who24h: 100, maxScale: 200 },
  { key: 'so2', label: 'SO₂ (Sulfur Dioxide)', unit: 'µg/m³', who24h: 40, maxScale: 150 },
  { key: 'co', label: 'CO (Carbon Monoxide)', unit: 'mg/m³', who24h: 4, maxScale: 10 },
];

export const PollutantBreakdown: React.FC<PollutantBreakdownProps> = ({ pollutants }) => {
  return (
    <GlassCard>
      <div className="mb-4">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          Pollutant Breakdown
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Compared against WHO 24h / 8h reference guidelines
        </p>
      </div>

      <div className="space-y-3.5">
        {METRICS.map((m) => {
          const val = pollutants[m.key] ?? 0;
          const pct = Math.min(100, Math.max(4, (val / m.maxScale) * 100));
          const ratio = val / m.who24h;
          const barColor =
            ratio <= 1
              ? 'bg-emerald-500'
              : ratio <= 2.5
              ? 'bg-amber-500'
              : 'bg-red-500';

          return (
            <div key={m.key} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700 dark:text-slate-200">{m.label}</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-semibold text-slate-900 dark:text-white">
                    {val} {m.unit}
                  </span>
                  <span className="text-[10px] text-slate-400">WHO: {m.who24h}</span>
                </div>
              </div>
              <div className="h-2 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </GlassCard>
  );
};

export default PollutantBreakdown;
