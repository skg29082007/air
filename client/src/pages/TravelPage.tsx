import { useEffect, useState } from 'react';
import { Navigation } from 'lucide-react';
import { fetchTravelAdvice } from '../services/api';
import { useAppStore } from '../stores/appStore';
import { TravelOption } from '../types';
import TravelForm from '../components/travel/TravelForm';
import ModeComparison from '../components/travel/ModeComparison';
import GlassCard from '../components/ui/GlassCard';
import Badge from '../components/ui/Badge';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';

export default function TravelPage() {
  const preferences = useAppStore((s) => s.preferences);
  const airQuality = useAppStore((s) => s.airQuality);
  const currentAqi = airQuality?.aqi ?? 145;

  const [options, setOptions] = useState<TravelOption[]>([]);
  const [summary, setSummary] = useState('');
  const [loading, setLoading] = useState(true);

  const runAnalysis = async (
    from: string,
    to: string,
    _mode: string,
    travelTime: string
  ) => {
    setLoading(true);
    const res = await fetchTravelAdvice(from, to, preferences, airQuality, travelTime);
    if (res.success && res.data) {
      setOptions(res.data.options);
      setSummary(res.data.summary);
    }
    setLoading(false);
  };

  useEffect(() => {
    let cancelled = false;
    async function loadInitial() {
      const res = await fetchTravelAdvice(
        'Home',
        'Workplace / School',
        preferences,
        airQuality,
        '30 mins'
      );
      if (!cancelled && res.success && res.data) {
        setOptions(res.data.options);
        setSummary(res.data.summary);
      }
      if (!cancelled) setLoading(false);
    }
    loadInitial();
    return () => {
      cancelled = true;
    };
    // Initial route analysis on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Smart Travel Advisor
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Compare travel modes weighing both tailpipe emissions and your pollution inhalation exposure
          </p>
        </div>
        <Badge variant={currentAqi > 150 ? 'danger' : 'info'}>
          Current AQI Context: {currentAqi}
        </Badge>
      </div>

      <TravelForm onSubmit={runAnalysis} loading={loading} />

      {summary && (
        <GlassCard className="border-emerald-500/30 bg-emerald-500/5 text-sm text-slate-700 dark:text-slate-200">
          <strong>AI Travel Assessment:</strong> {summary}
        </GlassCard>
      )}

      {loading ? (
        <LoadingSpinner size="lg" label="Evaluating commute emissions and respiratory exposure..." />
      ) : options.length > 0 ? (
        <ModeComparison options={options} aqi={currentAqi} />
      ) : (
        <EmptyState
          icon={Navigation}
          title="Enter Your Route"
          description="Provide your starting point and destination to compare emissions and pollution exposure."
        />
      )}
    </div>
  );
}
