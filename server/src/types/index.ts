// ============================================
// AirWise AI Server — Type Definitions
// ============================================

export interface AirQualityData {
  aqi: number;
  category: AQICategory;
  dominantPollutant: string;
  pollutants: Pollutants;
  weather: WeatherData;
  healthAdvisory: string;
  timestamp: string;
  source: string;
  city: string;
  isSimulated: boolean;
}

export type AQICategory =
  | 'Good'
  | 'Moderate'
  | 'Unhealthy for Sensitive Groups'
  | 'Unhealthy'
  | 'Very Unhealthy'
  | 'Hazardous';

export interface Pollutants {
  pm25: number;
  pm10: number;
  o3: number;
  no2: number;
  so2: number;
  co: number;
}

export interface WeatherData {
  temperature: number;
  humidity: number;
  windSpeed: number;
  windDirection: string;
}

export interface Recommendation {
  id: string;
  title: string;
  category: RecommendationCategory;
  priority: 'high' | 'medium' | 'low';
  action: string;
  reason: string;
  impact: string;
  timeOfDay: string;
  icon: string;
}

export type RecommendationCategory =
  | 'transport'
  | 'indoor'
  | 'outdoor'
  | 'energy'
  | 'health'
  | 'community';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface DailyRoutine {
  morning: RoutineItem[];
  afternoon: RoutineItem[];
  evening: RoutineItem[];
  generatedAt: string;
  basedOnAqi: number;
}

export interface RoutineItem {
  time: string;
  activity: string;
  recommendation: string;
  aqiConsideration: string;
  icon: string;
}

export interface TravelQuery {
  from: string;
  to: string;
  mode: string;
  time: string;
}

export interface TravelOption {
  mode: string;
  duration: string;
  emissions: string;
  exposure: string;
  recommendation: string;
  score: number;
  icon: string;
  isRecommended: boolean;
}

export interface CommunityReport {
  id: string;
  category: ReportCategory;
  location: string;
  description: string;
  imageUrl?: string;
  timestamp: string;
  verified: boolean;
  userId?: string;
  upvotes: number;
}

export type ReportCategory =
  | 'smog'
  | 'burning'
  | 'dust'
  | 'industrial'
  | 'traffic'
  | 'other';

export interface UserPreferences {
  city: string;
  householdSize: number;
  commuteType: string;
  outdoorPreferences: string[];
  indoorConcerns: string[];
  lifestyle: string;
  notifications: boolean;
  theme: 'dark' | 'light';
}

export interface IndoorTip {
  id: string;
  title: string;
  description: string;
  benefit: string;
  priority: 'high' | 'medium' | 'low';
  category: string;
  icon: string;
}

export interface SustainableAlternative {
  id: string;
  currentActivity: string;
  alternative: string;
  category: string;
  emissionReduction: string;
  difficulty: 'easy' | 'moderate' | 'challenging';
  reason: string;
  icon: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface AQIForecast {
  date: string;
  aqi: number;
  category: AQICategory;
  dominantPollutant: string;
}

export interface ChatRequest {
  message: string;
  context?: {
    preferences?: UserPreferences;
    airQuality?: AirQualityData;
  };
}

export interface RecommendationRequest {
  preferences: UserPreferences;
  airQuality?: AirQualityData;
}

export interface RoutineRequest {
  preferences: UserPreferences;
  airQuality?: AirQualityData;
}

export interface TravelRequest {
  from: string;
  to: string;
  preferences: UserPreferences;
  airQuality?: AirQualityData;
}

export interface IndoorRequest {
  preferences: UserPreferences;
  airQuality?: AirQualityData;
}

export interface SustainableRequest {
  preferences: UserPreferences;
  airQuality?: AirQualityData;
}
