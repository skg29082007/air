import { useCallback, useEffect, useState } from 'react';
import { fetchAirQuality } from '../services/api';
import { useAppStore } from '../stores/appStore';
import { AirQualityData } from '../types';

export function useAirQuality(city: string) {
  const [data, setData] = useState<AirQualityData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const setStoreAirQuality = useAppStore((s) => s.setAirQuality);

  const load = useCallback(async () => {
    const targetCity = city.trim() || 'New Delhi';
    setLoading(true);
    setError(null);
    const res = await fetchAirQuality(targetCity);
    if (res.success && res.data) {
      setData(res.data);
      setStoreAirQuality(res.data);
    } else {
      setError(res.error || 'Failed to load air quality data');
    }
    setLoading(false);
  }, [city, setStoreAirQuality]);

  useEffect(() => {
    load();
  }, [load]);

  return { data, loading, error, refetch: load };
}
