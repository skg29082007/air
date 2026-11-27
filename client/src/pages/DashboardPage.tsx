import { useEffect, useState } from 'react';
import { Search, RefreshCw, MapPin, Download, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAirQuality } from '../hooks/useAirQuality';
import { useAppStore } from '../stores/appStore';
import { fetchForecast, fetchRecommendations } from '../services/api';
import { AQIForecast, Recommendation } from '../types';
import { downloadDailyReport } from '../utils/reportExport';
import AQIGauge from '../components/dashboard/AQIGauge';
import WeatherInfo from '../components/dashboard/WeatherInfo';
import PollutantBreakdown from '../components/dashboard/PollutantBreakdown';
import PollutionChart from '../components/dashboard/PollutionChart';
import HealthAdvisory from '../components/dashboard/HealthAdvisory';
import ForecastCard from '../components/dashboard/ForecastCard';
import CityComparisonCard from '../components/dashboard/CityComparisonCard';
import ActionPlanCard from '../components/dashboard/ActionPlanCard';
import GlassCard from '../components/ui/GlassCard';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Badge from '../components/ui/Badge';
import LoadingSpinner from '../components/ui/LoadingSpinner';

export default function DashboardPage() {
  const preferences = useAppStore((s) => s.preferences);
  const setPreferences = useAppStore((s) => s.setPreferences);
  const savedRecommendations = useAppStore((s) => s.savedRecommendations);
  const toggleSaveRecommendation = useAppStore((s) => s.toggleSaveRecommendation);

  const [cityInput, setCityInput] = useState(preferences.city || 'New Delhi');
  const [activeCity, setActiveCity] = useState(preferences.city || 'New Delhi');
  const { data, loading, error, refetch } = useAirQuality(activeCity);

  const [forecast, setForecast] = useState<AQIForecast[]>([]);
  const [forecastSource, setForecastSource] = useState('');
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [recsLoading, setRecsLoading] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cityInput.trim()) return;
    setActiveCity(cityInput.trim());
    setPreferences({ ...preferences, city: cityInput.trim() });
  };

  const handleUseLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(async (pos) => {
      try {
        const res = await fetch(
          `https://geocoding-api.open-meteo.com/v1/reverse?latitude=${pos.coords.latitude}&longitude=${pos.coords.longitude}`
        );
        if (res.ok) {
          const json = (await res.json()) as { results?: Array<{ name?: string }> };
          const detected = json?.results?.[0]?.name;
          if (detected) {
            setCityInput(detected);
            setActiveCity(detected);
            setPreferences({ ...preferences, city: detected });
          }
        }
      } catch {
        // User can search manually if reverse geocoding is unavailable
      }
    });
  };

  useEffect(() => {
    let cancelled = false;
    async function loadForecast() {
      const fRes = await fetchForecast(activeCity);
      if (!cancelled && fRes.success && fRes.data) {
        setForecast(fRes.data.forecast);
        setForecastSource(fRes.data.source);
      }
    }
    loadForecast();
    return () => {
      cancelled = true;
    };
  }, [activeCity]);

  useEffect(() => {
    if (!data) return;
    let cancelled = false;
    async function loadRecs() {
      setRecsLoading(true);
      const rRes = await fetchRecommendations(preferences, data);
      if (!cancelled && rRes.success && rRes.data) {
        setRecommendations(rRes.data.recommendations);
      }
      if (!cancelled) setRecsLoading(false);
    }
    loadRecs();
    return () => {
      cancelled = true;
    };
  }, [data, preferences]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Air Quality Dashboard
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Environmental intelligence, pollutant breakdown, and AI daily guidance
          </p>
        </div>

        <form
          onSubmit={handleSearch}
          role="search"
          aria-label="Search city air quality"
          className="flex flex-wrap items-center gap-2"
        >
          <Input
            placeholder="City or postal code..."
            aria-label="City or postal code"
            value={cityInput}
            onChange={(e) => setCityInput(e.target.value)}
            icon={Search}
            className="w-56 sm:w-64"
          />
          <Button type="submit" size="md" loading={loading}>
            Search
          </Button>
          <Button
            variant="secondary"
            size="md"
            onClick={handleUseLocation}
            title="Use device location (requires browser permission)"
            aria-label="Detect my location"
          >
            <MapPin aria-hidden="true" className="w-4 h-4" />
          </Button>
          <Button
            variant="secondary"
            size="md"
            onClick={refetch}
            title="Refresh"
            aria-label="Refresh air quality data"
          >
            <RefreshCw aria-hidden="true" className="w-4 h-4" />
          </Button>
          {data && (
            <Button
              variant="secondary"
              size="md"
              onClick={() => downloadDailyReport(data, recommendations)}
              aria-label="Download daily air quality report"
            >
              <Download aria-hidden="true" className="w-4 h-4" /> Report
            </Button>
          )}
        </form>
      </div>

      {error && (
        <GlassCard className="border-red-500/40 bg-red-500/10 text-red-400 text-sm">
          <div role="alert">{error}</div>
        </GlassCard>
      )}

      {loading && !data ? (
        <LoadingSpinner size="lg" label={`Fetching environmental data for ${activeCity}...`} />
      ) : data ? (
        <>
          {data.isSimulated && (
            <div
              role="status"
              className="rounded-xl bg-amber-500/10 border border-amber-500/30 px-4 py-2.5 text-xs text-amber-600 dark:text-amber-300 flex items-center justify-between"
            >
              <span>
                <strong>Notice:</strong> Live monitoring API was unreachable for &ldquo;{data.city}&rdquo;. Displaying clearly labeled sample demonstration data—never live measurements.
              </span>
              <Badge variant="warning">Sample Data</Badge>
            </div>
          )}

          <GlassCard className="border-emerald-500/30 bg-gradient-to-r from-emerald-500/10 via-cyan-500/5 to-transparent space-y-3">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-500">
                  <Sparkles aria-hidden="true" className="w-3.5 h-3.5" />
                  Daily Environmental Intelligence Summary
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  In <strong>{data.city}</strong>, {data.weather.windSpeed < 8 ? 'calm winds' : `${data.weather.windSpeed} km/h winds`} and {data.weather.temperature}°C temperatures mean{' '}
                  {data.aqi > 150
                    ? 'pollutants are accumulating near ground level—prioritize indoor HEPA filtration, enclosed low-emission transit, and zero indoor smoke sources.'
                    : data.aqi > 100
                    ? 'sensitive household members should pace heavy outdoor exertion and ventilate mainly during midday dispersion windows.'
                    : 'dispersion is favorable—use low-traffic routes and shared transit to help keep urban emissions low.'}
                </p>
              </div>
              <div className="shrink-0 grid grid-cols-2 gap-2 text-xs">
                <div className="px-3 py-2 rounded-xl bg-white/60 dark:bg-white/5 border border-slate-200 dark:border-white/10">
                  <div className="text-slate-500 dark:text-slate-400">Household Focus</div>
                  <div className="font-semibold text-slate-900 dark:text-white">
                    {preferences.householdSize} member(s)
                  </div>
                </div>
                <div className="px-3 py-2 rounded-xl bg-white/60 dark:bg-white/5 border border-slate-200 dark:border-white/10">
                  <div className="text-slate-500 dark:text-slate-400">Primary Commute</div>
                  <div className="font-semibold capitalize text-slate-900 dark:text-white">
                    {preferences.commuteType.replace('-', ' ')}
                  </div>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 text-xs pt-2 border-t border-emerald-500/20">
              <Link to="/routine" className="text-emerald-500 hover:underline font-medium">
                Plan Smog-Safe Routine →
              </Link>
              <Link to="/indoor" className="text-cyan-500 hover:underline font-medium">
                Indoor Air Hacks →
              </Link>
              <Link to="/travel" className="text-emerald-500 hover:underline font-medium">
                Compare Commute Exposure →
              </Link>
              <Link to="/sustainable" className="text-cyan-500 hover:underline font-medium">
                Measure Choice Impact →
              </Link>
            </div>
          </GlassCard>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <AQIGauge
              aqi={data.aqi}
              category={data.category}
              dominantPollutant={data.dominantPollutant}
            />
            <HealthAdvisory
              aqi={data.aqi}
              advisory={data.healthAdvisory}
              source={data.source}
              timestamp={data.timestamp}
              isSimulated={data.isSimulated}
            />
            <WeatherInfo weather={data.weather} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <PollutionChart
              basePm25={data.pollutants.pm25}
              basePm10={data.pollutants.pm10}
            />
            <PollutantBreakdown pollutants={data.pollutants} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ForecastCard forecast={forecast} source={forecastSource} />
            <CityComparisonCard primaryData={data} />
          </div>

          <ActionPlanCard
            city={data.city}
            aqi={data.aqi}
            recommendations={recommendations}
            savedRecommendations={savedRecommendations}
            loading={recsLoading}
            onToggleSave={toggleSaveRecommendation}
          />
        </>
      ) : null}
    </div>
  );
}
