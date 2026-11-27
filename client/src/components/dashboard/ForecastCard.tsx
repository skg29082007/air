import React from 'react';
import { CalendarDays } from 'lucide-react';
import { AQIForecast } from '../../types';
import GlassCard from '../ui/GlassCard';
import { getAQIColor } from '../../utils/aqi';
import { formatDate } from '../../utils/format';

interface ForecastCardProps {
  forecast: AQIForecast[];
  source: string;
}

export const ForecastCard: React.FC<ForecastCardProps> = ({ forecast, source }) => {
  return (
    <GlassCard>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <CalendarDays aria-hidden="true" className="w-5 h-5 text-cyan-400" />
          <h2 className="text-base font-semibold">5-Day AQI Forecast</h2>
        </div>
        <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[180px]">
          {source}
        </span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        {forecast.map((f) => (
          <div
            key={f.date}
            className="p-3 rounded-xl bg-slate-100/80 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-center"
          >
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {formatDate(f.date)}
            </div>
            <div className={`text-xl font-bold font-mono mt-1 ${getAQIColor(f.aqi)}`}>
              {f.aqi}
            </div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
              {f.category}
            </div>
          </div>
        ))}
      </div>
    </GlassCard>
  );
};

export default ForecastCard;
