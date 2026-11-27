import React, { useEffect, useState } from 'react';
import { Leaf } from 'lucide-react';
import { fetchSustainableAlts } from '../services/api';
import { useAppStore } from '../stores/appStore';
import { SustainableAlternative } from '../types';
import AlternativeCard from '../components/sustainable/AlternativeCard';
import ImpactMeter from '../components/sustainable/ImpactMeter';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';

const CATEGORIES = ['All', 'Transport', 'Energy', 'Home', 'Food'];

export default function SustainablePage() {
  const preferences = useAppStore((s) => s.preferences);
  const airQuality = useAppStore((s) => s.airQuality);
  const [alternatives, setAlternatives] = useState<SustainableAlternative[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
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

  const filtered =
    selectedCategory === 'All'
      ? alternatives
      : alternatives.filter((a) => a.category.toLowerCase() === selectedCategory.toLowerCase());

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

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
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
