import React, { useEffect, useState } from 'react';
import {
  Search,
  RefreshCw,
  MapPin,
  Download,
  Sparkles,
  Bookmark,
  BookmarkCheck,
  ArrowLeftRight,
  CalendarDays,
} from 'lucide-react';
import { useAirQuality } from '../hooks/useAirQuality';
import { useAppStore } from '../stores/appStore';
import {
  fetchAirQuality,
  fetchForecast,
  fetchRecommendations,
} from '../services/api';
import { AirQualityData, AQIForecast, Recommendation } from '../types';
import AQIGauge from '../components/dashboard/AQIGauge';
import WeatherInfo from '../components/dashboard/WeatherInfo';
import PollutantBreakdown from '../components/dashboard/PollutantBreakdown';
import PollutionChart from '../components/dashboard/PollutionChart';
import HealthAdvisory from '../components/dashboard/HealthAdvisory';
import GlassCard from '../components/ui/GlassCard';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Badge from '../components/ui/Badge';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { getAQIColor } from '../utils/aqi';
import { formatDate } from '../utils/format';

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

  // City comparison
  const [compareCity, setCompareCity] = useState('London');
  const [compareData, setCompareData] = useState<AirQualityData | null>(null);
  const [compareLoading, setCompareLoading] = useState(false);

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
          const json = await res.json();
          const detected = json?.results?.[0]?.name;
          if (detected) {
            setCityInput(detected);
            setActiveCity(detected);
            setPreferences({ ...preferences, city: detected });
          }
        }
      } catch {
        // user can search manually if reverse geocoding unavailable
      }
    });
  };

  useEffect(() => {
    let cancelled = false;
    async function loadExtras() {
      const fRes = await fetchForecast(activeCity);
      if (!cancelled && fRes.success && fRes.data) {
        setForecast(fRes.data.forecast);
        setForecastSource(fRes.data.source);
      }
    }
    loadExtras();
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

  const handleCompare = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!compareCity.trim()) return;
    setCompareLoading(true);
    const res = await fetchAirQuality(compareCity.trim());
    if (res.success && res.data) {
      setCompareData(res.data);
    }
    setCompareLoading(false);
  };

  const handleDownloadReport = () => {
    if (!data) return;
    const lines = [
      `AIRWISE AI — DAILY ENVIRONMENTAL QUALITY REPORT`,
      `================================================`,
      `Location: ${data.city}`,
      `Timestamp: ${data.timestamp}`,
      `Data Type: ${data.isSimulated ? 'Sample Demonstration Data (Live API Unavailable)' : 'Environmental Monitoring Measurement'}`,
      `Source: ${data.source}`,
      ``,
      `SUMMARY`,
      `US AQI: ${data.aqi} (${data.category})`,
      `Dominant Pollutant: ${data.dominantPollutant.toUpperCase()}`,
      `Health Advisory: ${data.healthAdvisory}`,
      ``,
      `POLLUTANTS`,
      `- PM2.5: ${data.pollutants.pm25} µg/m³`,
      `- PM10: ${data.pollutants.pm10} µg/m³`,
      `- O3: ${data.pollutants.o3} µg/m³`,
      `- NO2: ${data.pollutants.no2} µg/m³`,
      `- SO2: ${data.pollutants.so2} µg/m³`,
      `- CO: ${data.pollutants.co} mg/m³`,
      ``,
      `WEATHER`,
      `- Temperature: ${data.weather.temperature}°C`,
      `- Humidity: ${data.weather.humidity}%`,
      `- Wind: ${data.weather.windSpeed} km/h (${data.weather.windDirection})`,
      ``,
      `AI-GENERATED RECOMMENDATIONS (Informational Only)`,
      ...recommendations.map(
        (r, i) => `${i + 1}. [${r.priority.toUpperCase()} | ${r.timeOfDay}] ${r.title}\n   Action: ${r.action}\n   Reason: ${r.reason}`
      ),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `airwise-report-${data.city.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Air Quality Dashboard
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Environmental intelligence, pollutant breakdown, and AI daily guidance
          </p>
        </div>

        <form onSubmit={handleSearch} role="search" aria-label="Search city air quality" className="flex flex-wrap items-center gap-2">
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
          <Button variant="secondary" size="md" onClick={refetch} title="Refresh" aria-label="Refresh air quality data">
            <RefreshCw aria-hidden="true" className="w-4 h-4" />
          </Button>
          {data && (
            <Button variant="secondary" size="md" onClick={handleDownloadReport} aria-label="Download daily air quality report">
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
          {/* Simulated warning banner if fallback */}
          {data.isSimulated && (
            <div role="status" className="rounded-xl bg-amber-500/10 border border-amber-500/30 px-4 py-2.5 text-xs text-amber-600 dark:text-amber-300 flex items-center justify-between">
              <span>
                <strong>Notice:</strong> Live monitoring API was unreachable for &ldquo;{data.city}&rdquo;. Displaying clearly labeled sample demonstration data—never live measurements.
              </span>
              <Badge variant="warning">Sample Data</Badge>
            </div>
          )}

          {/* Daily Environmental Summary & Direct Impact */}
          <GlassCard className="border-emerald-500/30 bg-gradient-to-r from-emerald-500/10 via-cyan-500/5 to-transparent">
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
          </GlassCard>

          {/* Top Grid: Gauge + Health Advisory + Weather */}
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

          {/* Middle Grid: Trend Chart + Pollutant Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <PollutionChart
              basePm25={data.pollutants.pm25}
              basePm10={data.pollutants.pm10}
            />
            <PollutantBreakdown pollutants={data.pollutants} />
          </div>

          {/* 5-Day Forecast & City Comparison */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <GlassCard>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <CalendarDays className="w-5 h-5 text-cyan-400" />
                  <h3 className="text-base font-semibold">5-Day AQI Forecast</h3>
                </div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[180px]">
                  {forecastSource}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {forecast.map((f) => (
                  <div
                    key={f.date}
                    className="p-3 rounded-xl bg-slate-100/80 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-center"
                  >
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {formatDate(f.date)}
                    </div>
                    <div className={`text-xl font-bold font-mono mt-1 ${getAQIColor(f.aqi)}`}>
                      {f.aqi}
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {f.category}
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>

            <GlassCard>
              <div className="flex items-center gap-2 mb-3">
                <ArrowLeftRight className="w-5 h-5 text-emerald-400" />
                <h3 className="text-base font-semibold">Compare Cities</h3>
              </div>
              <form onSubmit={handleCompare} className="flex gap-2 mb-4">
                <Input
                  placeholder="Compare with another city..."
                  value={compareCity}
                  onChange={(e) => setCompareCity(e.target.value)}
                  className="flex-1"
                />
                <Button type="submit" variant="secondary" loading={compareLoading}>
                  Compare
                </Button>
              </form>

              {compareData ? (
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-white/5 border border-slate-200 dark:border-white/10">
                    <div className="text-xs text-slate-500 truncate">{data.city}</div>
                    <div className={`text-2xl font-bold font-mono ${getAQIColor(data.aqi)}`}>
                      {data.aqi} AQI
                    </div>
                    <div className="text-xs text-slate-500">PM2.5: {data.pollutants.pm25} µg/m³</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-white/5 border border-slate-200 dark:border-white/10">
                    <div className="text-xs text-slate-500 truncate">{compareData.city}</div>
                    <div className={`text-2xl font-bold font-mono ${getAQIColor(compareData.aqi)}`}>
                      {compareData.aqi} AQI
                    </div>
                    <div className="text-xs text-slate-500">
                      PM2.5: {compareData.pollutants.pm25} µg/m³
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Enter any city (e.g., Tokyo, Lahore, London) to compare AQI and PM2.5 exposure side-by-side.
                </p>
              )}
            </GlassCard>
          </div>

          {/* AI Daily Recommendations */}
          <GlassCard>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-emerald-400" />
                <div>
                  <h3 className="text-base font-semibold">
                    Personalized AI Action Plan
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Tailored to {data.city} (AQI {data.aqi}) and your household profile
                  </p>
                </div>
              </div>
              <Badge variant="info">AI-Generated</Badge>
            </div>

            {recsLoading ? (
              <LoadingSpinner size="sm" label="Generating personalized recommendations..." />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {recommendations.map((rec) => {
                  const isSaved = savedRecommendations.some((s) => s.title === rec.title);
                  return (
                    <div
                      key={rec.id}
                      className="p-4 rounded-xl bg-slate-100/80 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <Badge
                            variant={
                              rec.priority === 'high'
                                ? 'danger'
                                : rec.priority === 'medium'
                                ? 'warning'
                                : 'success'
                            }
                          >
                            {rec.priority} • {rec.timeOfDay}
                          </Badge>
                          <button
                            onClick={() => toggleSaveRecommendation(rec)}
                            aria-label="Save recommendation"
                            className="p-1 rounded-lg text-slate-400 hover:text-emerald-400 transition-colors"
                          >
                            {isSaved ? (
                              <BookmarkCheck className="w-4 h-4 text-emerald-400" />
                            ) : (
                              <Bookmark className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                        <h4 className="font-semibold text-sm text-slate-900 dark:text-white">
                          {rec.title}
                        </h4>
                        <p className="text-xs text-slate-700 dark:text-slate-300">
                          <strong>Action:</strong> {rec.action}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          <strong>Why:</strong> {rec.reason}
                        </p>
                      </div>
                      <div className="pt-2 border-t border-slate-200 dark:border-white/10 text-[11px] text-emerald-600 dark:text-emerald-400">
                        Impact: {rec.impact}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </GlassCard>
        </>
      ) : null}
    </div>
  );
}
