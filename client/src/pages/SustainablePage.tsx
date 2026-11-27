import { useEffect, useState } from 'react';
import { Leaf, CheckCircle2, ShieldCheck } from 'lucide-react';
import { fetchSustainableAlts } from '../services/api';
import { useAppStore } from '../stores/appStore';
import { SustainableAlternative } from '../types';
import AlternativeCard from '../components/sustainable/AlternativeCard';
import ImpactMeter from '../components/sustainable/ImpactMeter';
import GlassCard from '../components/ui/GlassCard';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';

const CATEGORIES = ['All', 'Transport', 'Energy', 'Home', 'Food'];

export default function SustainablePage() {
  const preferences = useAppStore((s) => s.preferences);
  const airQuality = useAppStore((s) => s.airQuality);
  const [alternatives, setAlternatives] = useState<SustainableAlternative[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [adoptedIds, setAdoptedIds] = useState<string[]>(['alt-1', 'alt-6']);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      const res = await fetchSustainableAlts(preferences, airQuality);
      if (!cancelled && res.success && res.data) {
        setAlternatives(res.data.alternatives);
      }
      if (!cancelled) setLoading(false);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [preferences, airQuality]);

  const toggleAdopted = (id: string) => {
    setAdoptedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const filtered =
    selectedCategory === 'All'
      ? alternatives
      : alternatives.filter((a) => a.category.toLowerCase() === selectedCategory.toLowerCase());

  const adoptedAlts = alternatives.filter((a) => adoptedIds.includes(a.id));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          Sustainable Living Alternatives
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Practical swaps for high-emission daily habits with transparent environmental reasoning
        </p>
      </div>

      {loading ? (
        <LoadingSpinner size="lg" label="Loading sustainable living alternatives..." />
      ) : alternatives.length > 0 ? (
        <>
          <ImpactMeter alternatives={alternatives} />

          {/* Interactive Direct Impact Explorer */}
          <GlassCard className="border-emerald-500/30 bg-emerald-500/5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck aria-hidden="true" className="w-5 h-5 text-emerald-400" />
                <div>
                  <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                    Direct Impact of Your Choices ({adoptedAlts.length} of {alternatives.length} Selected)
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Select actions your household commits to today to see how they directly reduce local smog and exposure
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {alternatives.map((alt) => {
                const active = adoptedIds.includes(alt.id);
                return (
                  <button
                    key={alt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleAdopted(alt.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                      active
                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-600 dark:text-emerald-300'
                        : 'bg-white/70 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <CheckCircle2 aria-hidden="true" className="w-3.5 h-3.5" />
                    <span>{alt.alternative}</span>
                  </button>
                );
              })}
            </div>

            {adoptedAlts.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-emerald-500/20 text-xs">
                {adoptedAlts.map((alt) => (
                  <div
                    key={alt.id}
                    className="p-3 rounded-xl bg-white/70 dark:bg-white/5 border border-slate-200 dark:border-white/10"
                  >
                    <div className="font-semibold text-slate-900 dark:text-white">
                      {alt.alternative}
                    </div>
                    <div className="text-emerald-600 dark:text-emerald-400 mt-0.5">
                      Direct Benefit: {alt.emissionReduction}
                    </div>
                    <p className="text-slate-600 dark:text-slate-400 mt-1">{alt.reason}</p>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter alternatives by category">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={selectedCategory === cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium border transition-all ${
                  selectedCategory === cat
                    ? 'bg-emerald-500/15 border-emerald-500 text-emerald-500'
                    : 'bg-white/70 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((alt) => (
              <AlternativeCard key={alt.id} alternative={alt} />
            ))}
          </div>
        </>
      ) : (
        <EmptyState
          icon={Leaf}
          title="No Alternatives Found"
          description="Unable to load sustainable living recommendations right now."
        />
      )}
    </div>
  );
}
