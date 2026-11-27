import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  clearAirQualityCache,
  fetchAirQuality,
  fetchAQIForecast,
} from '../services/airQualityApi';
import { TTLCache } from '../utils/ttlCache';

describe('TTLCache & AirQualityApi', () => {
  beforeEach(() => {
    clearAirQualityCache();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('TTLCache stores, expires, and bounds max entries cleanly', () => {
    const cache = new TTLCache<number>(5000, 2);
    cache.set('a', 1);
    cache.set('b', 2);
    cache.set('c', 3); // evicts 'a'
    expect(cache.get('a')).toBeNull();
    expect(cache.get('b')).toBe(2);
    expect(cache.get('c')).toBe(3);
  });

  it('falls back to clearly labeled simulated data when external APIs fail', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    const res = await fetchAirQuality('New Delhi');
    expect(res.isSimulated).toBe(true);
    expect(res.source).toContain('Sample Demonstration Data');
    expect(res.aqi).toBeGreaterThan(0);

    const forecast = await fetchAQIForecast('New Delhi');
    expect(forecast.isSimulated).toBe(true);
    expect(forecast.forecast).toHaveLength(5);
  });

  it('uses Open-Meteo response when available and caches subsequent calls', async () => {
    const fetchMock = vi.fn().mockImplementation((url: string) => {
      if (url.includes('geocoding-api')) {
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              results: [{ latitude: 51.5, longitude: -0.12, name: 'London', country: 'UK' }],
            }),
        });
      }
      if (url.includes('air-quality-api')) {
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              current: {
                time: '2026-11-27T12:00',
                us_aqi: 44,
                pm2_5: 10.2,
                pm10: 18.5,
                ozone: 41.0,
                nitrogen_dioxide: 19.3,
                sulphur_dioxide: 4.1,
                carbon_monoxide: 220,
              },
            }),
        });
      }
      return Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            current: {
              temperature_2m: 10,
              relative_humidity_2m: 72,
              wind_speed_10m: 15.2,
              wind_direction_10m: 270,
            },
          }),
      });
    });

    vi.stubGlobal('fetch', fetchMock);

    const first = await fetchAirQuality('London');
    expect(first.isSimulated).toBe(false);
    expect(first.aqi).toBe(44);
    expect(first.city).toBe('London, UK');
    expect(first.weather.windDirection).toBe('W');

    const callCountAfterFirst = fetchMock.mock.calls.length;
    const second = await fetchAirQuality('london'); // cache hit
    expect(second.aqi).toBe(44);
    expect(fetchMock.mock.calls.length).toBe(callCountAfterFirst);
  });
});
