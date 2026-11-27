import React from 'react';
import { Thermometer, Droplets, Wind, Compass } from 'lucide-react';
import { WeatherData } from '../../types';
import GlassCard from '../ui/GlassCard';

interface WeatherInfoProps {
  weather: WeatherData;
}

export const WeatherInfo: React.FC<WeatherInfoProps> = ({ weather }) => {
  const items = [
    {
      label: 'Temperature',
      value: `${weather.temperature}°C`,
      icon: Thermometer,
      color: 'text-amber-400',
      note: weather.temperature < 15 ? 'Cool air favors inversion' : 'Moderate thermal mixing',
    },
    {
      label: 'Humidity',
      value: `${weather.humidity}%`,
      icon: Droplets,
      color: 'text-cyan-400',
      note: weather.humidity > 70 ? 'Haze traps particles' : 'Moderate moisture',
    },
    {
      label: 'Wind Speed',
      value: `${weather.windSpeed} km/h`,
      icon: Wind,
      color: 'text-emerald-400',
      note: weather.windSpeed < 8 ? 'Low dispersion' : 'Active dispersion',
    },
    {
      label: 'Wind Direction',
      value: weather.windDirection,
      icon: Compass,
      color: 'text-purple-400',
      note: 'Surface flow vector',
    },
  ];

  return (
    <GlassCard>
      <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-4">
        Meteorological Dispersion
      </h3>
      <div className="grid grid-cols-2 gap-3">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="p-3 rounded-xl bg-slate-100/80 dark:bg-white/5 border border-slate-200 dark:border-white/10"
            >
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
                <Icon className={`w-4 h-4 ${item.color}`} />
                <span>{item.label}</span>
              </div>
              <div className="text-lg font-bold font-mono text-slate-900 dark:text-white">
                {item.value}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {item.note}
              </div>
            </div>
          );
        })}
      </div>
    </GlassCard>
  );
};

export default WeatherInfo;
