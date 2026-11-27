import { AirQualityData, AQIForecast, Pollutants, WeatherData } from '../types';
import { getAQICategory, getHealthAdvisory } from '../utils/aqi';

interface WAQIApiResponse {
  status: string;
  data?: {
    aqi?: number;
    dominentpol?: string;
    iaqi?: Record<string, { v?: number }>;
    attributions?: Array<{ name?: string }>;
    time?: { iso?: string };
    city?: { name?: string };
  };
}

interface OpenMeteoGeoResponse {
  results?: Array<{
    latitude: number;
    longitude: number;
    name: string;
    country?: string;
  }>;
}

interface OpenMeteoAQResponse {
  current?: {
    time?: string;
    us_aqi?: number;
    pm2_5?: number;
    pm10?: number;
    ozone?: number;
    nitrogen_dioxide?: number;
    sulphur_dioxide?: number;
    carbon_monoxide?: number;
  };
  hourly?: {
    time?: string[];
    us_aqi?: number[];
  };
}

interface OpenMeteoWxResponse {
  current?: {
    temperature_2m?: number;
    relative_humidity_2m?: number;
    wind_speed_10m?: number;
    wind_direction_10m?: number;
  };
}

function degreesToCompass(deg: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round(deg / 45) % 8] || 'N';
}

function getSampleData(city: string): AirQualityData {
  const normalized = city.trim().toLowerCase();
  // Deterministic realistic baseline per sample city so comparisons make sense, clearly marked simulated
  const presets: Record<string, { aqi: number; pm25: number; pm10: number; temp: number; humidity: number; wind: number }> = {
    'new delhi': { aqi: 242, pm25: 192.4, pm10: 268.0, temp: 14, humidity: 72, wind: 4.2 },
    delhi: { aqi: 242, pm25: 192.4, pm10: 268.0, temp: 14, humidity: 72, wind: 4.2 },
    lahore: { aqi: 268, pm25: 218.0, pm10: 295.0, temp: 13, humidity: 76, wind: 3.5 },
    beijing: { aqi: 138, pm25: 50.6, pm10: 94.0, temp: 4, humidity: 48, wind: 9.8 },
    london: { aqi: 42, pm25: 10.1, pm10: 18.4, temp: 9, humidity: 78, wind: 16.5 },
    'new york': { aqi: 48, pm25: 11.5, pm10: 21.0, temp: 7, humidity: 62, wind: 14.2 },
    tokyo: { aqi: 36, pm25: 8.6, pm10: 16.2, temp: 11, humidity: 54, wind: 12.0 },
    mumbai: { aqi: 154, pm25: 61.2, pm10: 124.5, temp: 27, humidity: 65, wind: 11.4 },
  };

  const preset = presets[normalized] || { aqi: 118, pm25: 42.5, pm10: 78.2, temp: 16, humidity: 64, wind: 7.5 };

  return {
    aqi: preset.aqi,
    category: getAQICategory(preset.aqi),
    dominantPollutant: 'pm25',
    pollutants: {
      pm25: preset.pm25,
      pm10: preset.pm10,
      o3: 38.4,
      no2: 44.1,
      so2: 14.2,
      co: 1.1,
    },
    weather: {
      temperature: preset.temp,
      humidity: preset.humidity,
      windSpeed: preset.wind,
      windDirection: 'NW',
    },
    healthAdvisory: getHealthAdvisory(preset.aqi),
    timestamp: new Date().toISOString(),
    source: 'Sample Demonstration Data (Live API Unavailable)',
    city: city || 'New Delhi',
    isSimulated: true,
  };
}

async function fetchFromWAQI(city: string, token: string): Promise<AirQualityData | null> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);
    const url = `https://api.waqi.info/feed/${encodeURIComponent(city)}/?token=${encodeURIComponent(token)}`;
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);

    if (!response.ok) return null;
    const json = (await response.json()) as WAQIApiResponse;
    if (json.status !== 'ok' || !json.data || typeof json.data.aqi !== 'number') {
      return null;
    }

    const d = json.data;
    const iaqi = d.iaqi || {};
    const aqi = Number(d.aqi);

    const pollutants: Pollutants = {
      pm25: Number(iaqi.pm25?.v ?? 0),
      pm10: Number(iaqi.pm10?.v ?? 0),
      o3: Number(iaqi.o3?.v ?? 0),
      no2: Number(iaqi.no2?.v ?? 0),
      so2: Number(iaqi.so2?.v ?? 0),
      co: Number(iaqi.co?.v ?? 0),
    };

    const weather: WeatherData = {
      temperature: Number(iaqi.t?.v ?? 18),
      humidity: Number(iaqi.h?.v ?? 60),
      windSpeed: Number(iaqi.w?.v ?? 8),
      windDirection: 'NW',
    };

    const attribution = Array.isArray(d.attributions) && d.attributions[0]?.name
      ? `WAQI (${d.attributions[0].name})`
      : 'World Air Quality Index (WAQI)';

    return {
      aqi,
      category: getAQICategory(aqi),
      dominantPollutant: d.dominentpol || 'pm25',
      pollutants,
      weather,
      healthAdvisory: getHealthAdvisory(aqi),
      timestamp: d.time?.iso || new Date().toISOString(),
      source: attribution,
      city: d.city?.name || city,
      isSimulated: false,
    };
  } catch (err) {
    console.warn('[WAQI] Lookup failed:', (err as Error).message);
    return null;
  }
}

async function fetchFromOpenMeteo(city: string): Promise<AirQualityData | null> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7000);

    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
    const geoRes = await fetch(geoUrl, { signal: controller.signal });
    if (!geoRes.ok) {
      clearTimeout(timeout);
      return null;
    }

    const geoData = (await geoRes.json()) as OpenMeteoGeoResponse;
    const place = geoData?.results?.[0];
    if (!place) {
      clearTimeout(timeout);
      return null;
    }

    const { latitude, longitude, name, country } = place;
    const aqUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}&current=us_aqi,pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone`;
    const wxUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m`;

    const [aqRes, wxRes] = await Promise.all([
      fetch(aqUrl, { signal: controller.signal }),
      fetch(wxUrl, { signal: controller.signal }),
    ]);
    clearTimeout(timeout);

    if (!aqRes.ok) return null;
    const aqJson = (await aqRes.json()) as OpenMeteoAQResponse;
    const wxJson = wxRes.ok ? ((await wxRes.json()) as OpenMeteoWxResponse) : null;

    const currentAq = aqJson?.current;
    if (!currentAq || typeof currentAq.us_aqi !== 'number') return null;

    const aqi = Math.round(currentAq.us_aqi);
    const pm25 = Number((currentAq.pm2_5 ?? 0).toFixed(1));
    const pm10 = Number((currentAq.pm10 ?? 0).toFixed(1));
    const o3 = Number((currentAq.ozone ?? 0).toFixed(1));
    const no2 = Number((currentAq.nitrogen_dioxide ?? 0).toFixed(1));
    const so2 = Number((currentAq.sulphur_dioxide ?? 0).toFixed(1));
    const co = Number((((currentAq.carbon_monoxide ?? 0) / 1000) || 0).toFixed(2)); // convert ug/m3 -> mg/m3 approx

    const currentWx = wxJson?.current || {};
    const windDir = typeof currentWx.wind_direction_10m === 'number'
      ? degreesToCompass(currentWx.wind_direction_10m)
      : 'NW';

    const dominant = pm25 >= pm10 * 0.6 ? 'pm25' : 'pm10';

    return {
      aqi,
      category: getAQICategory(aqi),
      dominantPollutant: dominant,
      pollutants: { pm25, pm10, o3, no2, so2, co },
      weather: {
        temperature: Math.round(currentWx.temperature_2m ?? 18),
        humidity: Math.round(currentWx.relative_humidity_2m ?? 60),
        windSpeed: Number((currentWx.wind_speed_10m ?? 8).toFixed(1)),
        windDirection: windDir,
      },
      healthAdvisory: getHealthAdvisory(aqi),
      timestamp: currentAq.time ? new Date(currentAq.time).toISOString() : new Date().toISOString(),
      source: 'Open-Meteo Atmospheric Monitoring (CAMS)',
      city: country ? `${name}, ${country}` : name,
      isSimulated: false,
    };
  } catch (err) {
    console.warn('[Open-Meteo] Lookup failed:', (err as Error).message);
    return null;
  }
}

const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const MAX_CACHE_ENTRIES = 100;

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const aqiCache = new Map<string, CacheEntry<AirQualityData>>();
const forecastCache = new Map<
  string,
  CacheEntry<{ forecast: AQIForecast[]; isSimulated: boolean; source: string }>
>();

function getCached<T>(cache: Map<string, CacheEntry<T>>, key: string): T | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }
  return entry.value;
}

function setCached<T>(cache: Map<string, CacheEntry<T>>, key: string, value: T): void {
  if (cache.size >= MAX_CACHE_ENTRIES) {
    const firstKey = cache.keys().next().value;
    if (firstKey !== undefined) cache.delete(firstKey);
  }
  cache.set(key, { value, expiresAt: Date.now() + CACHE_TTL_MS });
}

export async function fetchAirQuality(city: string): Promise<AirQualityData> {
  const cleanCity = city.trim() || 'New Delhi';
  const cacheKey = cleanCity.toLowerCase();
  const cached = getCached(aqiCache, cacheKey);
  if (cached) return cached;

  const waqiToken = process.env.WAQI_API_TOKEN;

  if (waqiToken && waqiToken !== 'your_waqi_token_here') {
    const waqiResult = await fetchFromWAQI(cleanCity, waqiToken);
    if (waqiResult) {
      setCached(aqiCache, cacheKey, waqiResult);
      return waqiResult;
    }
  }

  const openMeteoResult = await fetchFromOpenMeteo(cleanCity);
  if (openMeteoResult) {
    setCached(aqiCache, cacheKey, openMeteoResult);
    return openMeteoResult;
  }

  return getSampleData(cleanCity);
}

export async function fetchAQIForecast(city: string): Promise<{ forecast: AQIForecast[]; isSimulated: boolean; source: string }> {
  const cleanCity = city.trim() || 'New Delhi';
  const cacheKey = cleanCity.toLowerCase();
  const cached = getCached(forecastCache, cacheKey);
  if (cached) return cached;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7000);
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cleanCity)}&count=1&language=en&format=json`;
    const geoRes = await fetch(geoUrl, { signal: controller.signal });
    if (geoRes.ok) {
      const geoData = (await geoRes.json()) as OpenMeteoGeoResponse;
      const place = geoData?.results?.[0];
      if (place) {
        const aqUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${place.latitude}&longitude=${place.longitude}&hourly=us_aqi,pm2_5,pm10&forecast_days=5`;
        const aqRes = await fetch(aqUrl, { signal: controller.signal });
        clearTimeout(timeout);
        if (aqRes.ok) {
          const aqJson = (await aqRes.json()) as OpenMeteoAQResponse;
          const times = aqJson?.hourly?.time ?? [];
          const aqis = aqJson?.hourly?.us_aqi ?? [];

          const byDay = new Map<string, number[]>();
          times.forEach((t, idx) => {
            const day = t.slice(0, 10);
            const val = aqis[idx];
            if (typeof val === 'number') {
              if (!byDay.has(day)) byDay.set(day, []);
              byDay.get(day)!.push(val);
            }
          });

          const forecast: AQIForecast[] = Array.from(byDay.entries())
            .slice(0, 5)
            .map(([date, values]) => {
              const avg = Math.round(values.reduce((a, b) => a + b, 0) / values.length);
              return {
                date,
                aqi: avg,
                category: getAQICategory(avg),
                dominantPollutant: 'PM2.5',
              };
            });

          if (forecast.length > 0) {
            const payload = {
              forecast,
              isSimulated: false,
              source: 'Open-Meteo 5-Day Atmospheric Forecast',
            };
            setCached(forecastCache, cacheKey, payload);
            return payload;
          }
        }
      }
    }
    clearTimeout(timeout);
  } catch (err) {
    console.warn('[Open-Meteo Forecast] Lookup failed:', (err as Error).message);
  }

  // Simulated fallback forecast
  const baseSample = getSampleData(cleanCity);
  const offsets = [0, -14, 18, -22, -8];
  const forecast: AQIForecast[] = offsets.map((offset, idx) => {
    const d = new Date();
    d.setDate(d.getDate() + idx);
    const aqi = Math.max(20, baseSample.aqi + offset);
    return {
      date: d.toISOString().slice(0, 10),
      aqi,
      category: getAQICategory(aqi),
      dominantPollutant: 'PM2.5',
    };
  });

  return {
    forecast,
    isSimulated: true,
    source: 'Sample Forecast Data (Live API Unavailable)',
  };
}
