import { useEffect, useState } from 'react';
import { Calendar, Sparkles, RefreshCw } from 'lucide-react';
import { fetchRoutine } from '../services/api';
import { useAppStore } from '../stores/appStore';
import { DailyRoutine } from '../types';
import RoutinePlanner from '../components/routine/RoutinePlanner';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Badge from '../components/ui/Badge';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';

export default function RoutinePage() {
  const preferences = useAppStore((s) => s.preferences);
  const airQuality = useAppStore((s) => s.airQuality);

  const [routine, setRoutine] = useState<DailyRoutine | null>(null);
  const [customFocus, setCustomFocus] = useState('Work commute, school drop-off & indoor fitness');
  const [loading, setLoading] = useState(true);

  const generate = async (focus?: string) => {
    setLoading(true);
    const res = await fetchRoutine(preferences, airQuality, focus ?? customFocus);
    if (res.success && res.data) {
      setRoutine(res.data.routine);
    }
    setLoading(false);
  };

  useEffect(() => {
    let cancelled = false;
    async function loadInitial() {
      const res = await fetchRoutine(preferences, airQuality, customFocus);
      if (!cancelled && res.success && res.data) {
        setRoutine(res.data.routine);
      }
      if (!cancelled) setLoading(false);
    }
    loadInitial();
    return () => {
      cancelled = true;
    };
    // Initial routine load on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Smart Daily Routine Planner
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            AI-adapted schedule balancing outdoor pollution windows, ventilation, and family needs
          </p>
        </div>

        <div className="flex items-center gap-2">
          {routine && (
            <Badge variant={routine.basedOnAqi > 150 ? 'danger' : 'info'}>
              Based on {routine.basedOnAqi} AQI
            </Badge>
          )}
          <Badge variant="success">AI-Generated</Badge>
        </div>
      </div>

      {/* Customize Routine Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          generate(customFocus);
        }}
        className="glass-card p-4 flex flex-col sm:flex-row items-stretch sm:items-end gap-3"
      >
        <Input
          label="Customize for Today's Needs (Work, School, Travel, Family)"
          placeholder="e.g., School run at 8 AM, office commute, evening workout..."
          value={customFocus}
          onChange={(e) => setCustomFocus(e.target.value)}
          className="flex-1"
        />
        <Button type="submit" loading={loading}>
          <RefreshCw className="w-4 h-4" /> Regenerate Schedule
        </Button>
      </form>

      {loading ? (
        <LoadingSpinner size="lg" label="Building your pollution-aware daily schedule..." />
      ) : routine ? (
        <RoutinePlanner routine={routine} />
      ) : (
        <EmptyState
          icon={Calendar}
          title="No Routine Generated Yet"
          description="Generate a personalized morning, afternoon, and evening schedule based on current AQI."
          action={{ label: 'Generate Routine', onClick: () => generate() }}
        />
      )}

      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
        <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
        <span>
          Schedule recommendations are AI-generated from your preferences ({preferences.commuteType}, household of {preferences.householdSize}).
        </span>
      </div>
    </div>
  );
}
