import { useCallback, useEffect, useState } from 'react';
import { fetchAirQuality } from '../services/api';
import { useAppStore } from '../stores/appStore';
import { AirQualityData } from '../types';

export function useAirQuality(city: string) {
  const [data, setData] = useState<AirQualityData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const setStoreAirQuality = useAppStore((s) => s.setAirQuality);

  const refetch = useCallback(async () => {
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
    let cancelled = false;
    async function fetchInitial() {
      const targetCity = city.trim() || 'New Delhi';
      const res = await fetchAirQuality(targetCity);
      if (cancelled) return;
      if (res.success && res.data) {
        setData(res.data);
        setStoreAirQuality(res.data);
        setError(null);
      } else {
        setError(res.error || 'Failed to load air quality data');
      }
      setLoading(false);
    }
    fetchInitial();
    return () => {
      cancelled = true;
    };
  }, [city, setStoreAirQuality]);

  return { data, loading, error, refetch };
}
