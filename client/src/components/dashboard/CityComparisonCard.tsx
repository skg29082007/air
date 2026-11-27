import React, { useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { AirQualityData } from '../../types';
import { fetchAirQuality } from '../../services/api';
import { getAQIColor } from '../../utils/aqi';
import GlassCard from '../ui/GlassCard';
import Input from '../ui/Input';
import Button from '../ui/Button';

interface CityComparisonCardProps {
  primaryData: AirQualityData;
}

export const CityComparisonCard: React.FC<CityComparisonCardProps> = ({ primaryData }) => {
  const [compareCity, setCompareCity] = useState('London');
  const [compareData, setCompareData] = useState<AirQualityData | null>(null);
  const [loading, setLoading] = useState(false);

  const handleCompare = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!compareCity.trim()) return;
    setLoading(true);
    const res = await fetchAirQuality(compareCity.trim());
    if (res.success && res.data) {
      setCompareData(res.data);
    }
    setLoading(false);
  };

  return (
    <GlassCard>
      <div className="flex items-center gap-2 mb-3">
        <ArrowLeftRight aria-hidden="true" className="w-5 h-5 text-emerald-400" />
        <h2 className="text-base font-semibold">Compare Cities</h2>
      </div>
      <form onSubmit={handleCompare} className="flex gap-2 mb-4">
        <Input
          placeholder="Compare with another city..."
          aria-label="Compare with another city"
          value={compareCity}
          onChange={(e) => setCompareCity(e.target.value)}
          className="flex-1"
        />
        <Button type="submit" variant="secondary" loading={loading}>
          Compare
        </Button>
      </form>

      {compareData ? (
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-white/5 border border-slate-200 dark:border-white/10">
            <div className="text-xs text-slate-500 truncate">{primaryData.city}</div>
            <div className={`text-2xl font-bold font-mono ${getAQIColor(primaryData.aqi)}`}>
              {primaryData.aqi} AQI
            </div>
            <div className="text-xs text-slate-500">PM2.5: {primaryData.pollutants.pm25} µg/m³</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-white/5 border border-slate-200 dark:border-white/10">
            <div className="text-xs text-slate-500 truncate">{compareData.city}</div>
            <div className={`text-2xl font-bold font-mono ${getAQIColor(compareData.aqi)}`}>
              {compareData.aqi} AQI
            </div>
            <div className="text-xs text-slate-500">PM2.5: {compareData.pollutants.pm25} µg/m³</div>
          </div>
        </div>
      ) : (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Enter any city (e.g., Tokyo, Lahore, London) to compare AQI and PM2.5 exposure side-by-side.
        </p>
      )}
    </GlassCard>
  );
};

export default CityComparisonCard;
