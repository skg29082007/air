import React, { useState } from 'react';
import { MapPin, Navigation, Clock, Compass } from 'lucide-react';
import GlassCard from '../ui/GlassCard';
import Input from '../ui/Input';
import Button from '../ui/Button';

interface TravelFormProps {
  onSubmit: (from: string, to: string, mode: string, travelTime: string) => void;
  loading: boolean;
}

export const TravelForm: React.FC<TravelFormProps> = ({ onSubmit, loading }) => {
  const [from, setFrom] = useState('Home / Residential Sector');
  const [to, setTo] = useState('City Center / Office District');
  const [mode, setMode] = useState('public-transport');
  const [travelTime, setTravelTime] = useState('30 mins');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!from.trim() || !to.trim()) return;
    onSubmit(from.trim(), to.trim(), mode, travelTime.trim());
  };

  return (
    <GlassCard>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
        <Input
          label="Starting Location"
          icon={MapPin}
          placeholder="e.g., Sector 18"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
          required
        />
        <Input
          label="Destination"
          icon={Navigation}
          placeholder="e.g., Downtown Tech Park"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          required
        />
        <div className="space-y-1.5">
          <label
            htmlFor="travel-planned-mode"
            className="block text-xs font-medium uppercase tracking-wider text-slate-600 dark:text-slate-400"
          >
            Current / Planned Mode
          </label>
          <div className="relative">
            <Compass aria-hidden="true" className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              id="travel-planned-mode"
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="w-full rounded-xl bg-white dark:bg-navy-800 border border-slate-300 dark:border-white/10 pl-10 pr-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
            >
              <option value="car">Private Car</option>
              <option value="public-transport">Public Transport</option>
              <option value="carpool">Carpooling</option>
              <option value="bicycle">Cycling</option>
              <option value="walk">Walking</option>
            </select>
          </div>
        </div>
        <div className="flex gap-2 items-end">
          <Input
            label="Approx. Travel Time"
            icon={Clock}
            placeholder="e.g., 30 mins"
            value={travelTime}
            onChange={(e) => setTravelTime(e.target.value)}
            className="flex-1"
          />
          <Button type="submit" loading={loading} className="shrink-0 h-[42px]">
            Analyze
          </Button>
        </div>
      </form>
    </GlassCard>
  );
};

export default TravelForm;
