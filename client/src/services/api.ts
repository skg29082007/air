import {
  AirQualityData,
  ApiResponse,
  AQIForecast,
  CommunityReport,
  DailyRoutine,
  IndoorTip,
  Recommendation,
  ReportCategory,
  SustainableAlternative,
  TravelOption,
  UserPreferences,
} from '../types';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request<T>(endpoint: string, options?: RequestInit): Promise<ApiResponse<T>> {
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(options?.headers || {}),
      },
      ...options,
    });
    const json = (await res.json()) as ApiResponse<T>;
    if (!res.ok) {
      return {
        success: false,
        error: json.error || `Request failed with status ${res.status}`,
      };
    }
    return json;
  } catch (err) {
    return {
      success: false,
      error: (err as Error).message || 'Network error while connecting to AirWise server',
    };
  }
}

export function fetchAirQuality(city: string): Promise<ApiResponse<AirQualityData>> {
  return request<AirQualityData>(`/air-quality?city=${encodeURIComponent(city)}`);
}

export function fetchForecast(
  city: string
): Promise<ApiResponse<{ forecast: AQIForecast[]; isSimulated: boolean; source: string }>> {
  return request(`/air-quality/forecast?city=${encodeURIComponent(city)}`);
}

export function sendChatMessage(
  message: string,
  context?: { preferences?: Partial<UserPreferences>; airQuality?: Partial<AirQualityData> | null }
): Promise<ApiResponse<{ reply: string; isAiGenerated: boolean; usedFallback: boolean }>> {
  return request('/ai/chat', {
    method: 'POST',
    body: JSON.stringify({
      message,
      context: context
        ? {
            preferences: context.preferences,
            airQuality: context.airQuality || undefined,
          }
        : undefined,
    }),
  });
}

export function fetchRecommendations(
  preferences: Partial<UserPreferences>,
  airQuality?: AirQualityData | null
): Promise<ApiResponse<{ recommendations: Recommendation[]; usedFallback: boolean }>> {
  return request('/ai/recommendations', {
    method: 'POST',
    body: JSON.stringify({ preferences, airQuality: airQuality || undefined }),
  });
}

export function fetchRoutine(
  preferences: Partial<UserPreferences>,
  airQuality?: AirQualityData | null,
  customFocus?: string
): Promise<ApiResponse<{ routine: DailyRoutine; usedFallback: boolean }>> {
  return request('/ai/routine', {
    method: 'POST',
    body: JSON.stringify({ preferences, airQuality: airQuality || undefined, customFocus }),
  });
}

export function fetchTravelAdvice(
  from: string,
  to: string,
  preferences: Partial<UserPreferences>,
  airQuality?: AirQualityData | null,
  travelTime?: string
): Promise<ApiResponse<{ options: TravelOption[]; summary: string; usedFallback: boolean }>> {
  return request('/ai/travel', {
    method: 'POST',
    body: JSON.stringify({
      from,
      to,
      travelTime,
      preferences,
      airQuality: airQuality || undefined,
    }),
  });
}

export function fetchIndoorTips(
  preferences: Partial<UserPreferences>,
  airQuality?: AirQualityData | null
): Promise<ApiResponse<{ tips: IndoorTip[]; usedFallback: boolean }>> {
  return request('/ai/indoor', {
    method: 'POST',
    body: JSON.stringify({ preferences, airQuality: airQuality || undefined }),
  });
}

export function fetchSustainableAlts(
  preferences: Partial<UserPreferences>,
  airQuality?: AirQualityData | null
): Promise<ApiResponse<{ alternatives: SustainableAlternative[]; usedFallback: boolean }>> {
  return request('/ai/sustainable', {
    method: 'POST',
    body: JSON.stringify({ preferences, airQuality: airQuality || undefined }),
  });
}

export function fetchCommunityReports(): Promise<ApiResponse<CommunityReport[]>> {
  return request('/community');
}

export function submitCommunityReport(report: {
  category: ReportCategory;
  location: string;
  description: string;
  imageUrl?: string;
  userId?: string;
}): Promise<ApiResponse<CommunityReport>> {
  return request('/community', {
    method: 'POST',
    body: JSON.stringify(report),
  });
}

export function savePreferencesToServer(
  userId: string,
  preferences: UserPreferences
): Promise<ApiResponse<UserPreferences>> {
  return request('/user/preferences', {
    method: 'POST',
    body: JSON.stringify({ userId, preferences }),
  });
}
