import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import GlassCard from '../ui/GlassCard';
import Badge from '../ui/Badge';

interface TrendPoint {
  time: string;
  pm25: number;
  pm10: number;
}

interface PollutionChartProps {
  data?: TrendPoint[];
  basePm25?: number;
  basePm10?: number;
}

export const PollutionChart: React.FC<PollutionChartProps> = ({
  data,
  basePm25 = 48,
  basePm10 = 86,
}) => {
  const chartData = useMemo(() => {
    if (data && data.length > 0) return data;
    // Generate realistic 24-hour diurnal winter smog pattern around current measured baseline
    const curve = [1.15, 1.22, 1.18, 1.05, 0.85, 0.72, 0.78, 0.95, 1.12, 1.2, 1.08, 1.0];
    const hours = ['00:00', '02:00', '04:00', '06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', 'Now'];
    return hours.map((time, idx) => ({
      time,
      pm25: Number(Math.max(4, basePm25 * curve[idx]).toFixed(1)),
      pm10: Number(Math.max(8, basePm10 * curve[idx]).toFixed(1)),
    }));
  }, [data, basePm25, basePm10]);

  return (
    <GlassCard className="col-span-1 lg:col-span-2">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            24-Hour Particulate Trend (PM2.5 & PM10)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Diurnal dispersion pattern modeled around current reading (µg/m³)
          </p>
        </div>
        <Badge variant="info">Estimated Curve</Badge>
      </div>

      <div className="h-64 w-full" role="img" aria-label="24-hour PM2.5 and PM10 particulate trend area chart">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <defs>
              <linearGradient id="pm25Grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="pm10Grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
            <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} tickLine={false} />
            <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0b0b1f',
                borderColor: 'rgba(255,255,255,0.12)',
                borderRadius: '12px',
                color: '#f8fafc',
                fontSize: '12px',
              }}
            />
            <Legend wrapperStyle={{ fontSize: '12px' }} />
            <Area
              type="monotone"
              dataKey="pm25"
              name="PM2.5 (µg/m³)"
              stroke="#10b981"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#pm25Grad)"
            />
            <Area
              type="monotone"
              dataKey="pm10"
              name="PM10 (µg/m³)"
              stroke="#06b6d4"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#pm10Grad)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </GlassCard>
  );
};

export default PollutionChart;
