import React, { useEffect, useState } from 'react';
import { Home, Info } from 'lucide-react';
import { fetchIndoorTips } from '../services/api';
import { useAppStore } from '../stores/appStore';
import { IndoorTip } from '../types';
import IndoorTips from '../components/indoor/IndoorTips';
import GlassCard from '../components/ui/GlassCard';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';

export default function IndoorPage() {
  const preferences = useAppStore((s) => s.preferences);
  const airQuality = useAppStore((s) => s.airQuality);
  const [tips, setTips] = useState<IndoorTip[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      const res = await fetchIndoorTips(preferences, airQuality);
      if (!cancelled && res.success && res.data) {
        setTips(res.data.tips);
      }
      if (!cancelled) setLoading(false);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [preferences, airQuality]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          Indoor Air Quality Optimization
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Evidence-based strategies for ventilation, mechanical filtration, and indoor source control
        </p>
      </div>

      <GlassCard className="border-cyan-500/30 bg-cyan-500/5 flex items-start gap-3">
        <Info className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          <strong>Science Note:</strong> Indoor air quality relies on source reduction (eliminating smoke, incense, and aerosol sprays), timed ventilation when outdoor AQI improves, and properly sized <strong>True HEPA</strong> filtration. Houseplants add welcome greenery, but studies show plants alone cannot meaningfully purify the air in an entire room.
        </p>
      </GlassCard>

      {loading ? (
        <LoadingSpinner size="lg" label="Loading indoor air recommendations..." />
      ) : tips.length > 0 ? (
        <IndoorTips tips={tips} />
      ) : (
        <EmptyState
          icon={Home}
          title="No Indoor Tips Available"
          description="Unable to load indoor air quality recommendations right now."
        />
      )}
    </div>
  );
}
