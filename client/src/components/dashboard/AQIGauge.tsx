import React from 'react';
import { motion } from 'framer-motion';
import { getAQIColorHex, getAQIPlainExplanation } from '../../utils/aqi';
import GlassCard from '../ui/GlassCard';

interface AQIGaugeProps {
  aqi: number;
  category: string;
  dominantPollutant?: string;
}

export const AQIGauge: React.FC<AQIGaugeProps> = ({
  aqi,
  category,
  dominantPollutant = 'pm25',
}) => {
  const clamped = Math.min(Math.max(aqi, 0), 500);
  const color = getAQIColorHex(aqi);
  const radius = 84;
  const strokeWidth = 14;
  const circumference = Math.PI * radius; // semi-circle arc
  const progress = clamped / 500;
  const dashOffset = circumference * (1 - progress);

  return (
    <GlassCard className="flex flex-col items-center justify-between text-center">
      <div className="w-full flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2">
        <span className="uppercase tracking-wider font-medium">Current US AQI</span>
        <span className="font-mono uppercase px-2 py-0.5 rounded bg-slate-200/80 dark:bg-white/10">
          Primary: {dominantPollutant.toUpperCase()}
        </span>
      </div>

      <div
        role="img"
        aria-label={`Air Quality Index gauge showing ${Math.round(aqi)} (${category})`}
        className="relative w-56 h-32 flex items-end justify-center my-2"
      >
        <svg viewBox="0 0 200 115" className="w-full h-full overflow-visible">
          {/* Background track */}
          <path
            d="M 16 100 A 84 84 0 0 1 184 100"
            fill="none"
            stroke="currentColor"
            className="text-slate-200 dark:text-white/10"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          {/* Animated value arc */}
          <motion.path
            d="M 16 100 A 84 84 0 0 1 184 100"
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: dashOffset }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
          />
        </svg>

        <div className="absolute bottom-1 flex flex-col items-center">
          <span className="text-4xl sm:text-5xl font-extrabold font-mono tracking-tight" style={{ color }}>
            {Math.round(aqi)}
          </span>
        </div>
      </div>

      <div className="space-y-1.5 mt-1">
        <div
          className="inline-block px-3 py-1 rounded-full text-xs font-semibold border"
          style={{
            color,
            borderColor: `${color}55`,
            backgroundColor: `${color}18`,
          }}
        >
          {category}
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400 max-w-xs mx-auto leading-relaxed">
          {getAQIPlainExplanation(aqi)}
        </p>
      </div>
    </GlassCard>
  );
};

export default AQIGauge;
