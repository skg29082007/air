import { create } from 'zustand';
import { AirQualityData, Recommendation, UserPreferences } from '../types';

const PREFS_KEY = 'airwise_preferences';
const ONBOARDED_KEY = 'airwise_onboarded';
const SAVED_RECS_KEY = 'airwise_saved_recommendations';
const USER_ID_KEY = 'airwise_user_id';

export const defaultPreferences: UserPreferences = {
  city: 'New Delhi',
  householdSize: 3,
  commuteType: 'public-transport',
  outdoorPreferences: ['walking'],
  indoorConcerns: ['ventilation', 'dust'],
  lifestyle: 'moderate',
  notifications: true,
  theme: 'dark',
};

function loadInitialPreferences(): UserPreferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) {
      return { ...defaultPreferences, ...JSON.parse(raw) };
    }
  } catch {
    // ignore storage errors
  }
  return defaultPreferences;
}

function loadOnboarded(): boolean {
  try {
    return localStorage.getItem(ONBOARDED_KEY) === 'true';
  } catch {
    return false;
  }
}

function loadSavedRecommendations(): Recommendation[] {
  try {
    const raw = localStorage.getItem(SAVED_RECS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return [];
}

export function getOrCreateUserId(): string {
  try {
    let id = localStorage.getItem(USER_ID_KEY);
    if (!id) {
      id = `guest_${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(USER_ID_KEY, id);
    }
    return id;
  } catch {
    return 'guest';
  }
}

interface AppState {
  preferences: UserPreferences;
  setPreferences: (prefs: UserPreferences) => void;
  airQuality: AirQualityData | null;
  setAirQuality: (data: AirQualityData) => void;
  isOnboarded: boolean;
  setOnboarded: (val: boolean) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (val: boolean) => void;
  toggleSidebar: () => void;
  theme: 'dark' | 'light';
  setTheme: (theme: 'dark' | 'light') => void;
  toggleTheme: () => void;
  savedRecommendations: Recommendation[];
  toggleSaveRecommendation: (rec: Recommendation) => void;
  clearAllData: () => void;
}

const initialPrefs = loadInitialPreferences();

export const useAppStore = create<AppState>((set, get) => ({
  preferences: initialPrefs,
  setPreferences: (prefs) => {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch {
      // ignore
    }
    set({ preferences: prefs, theme: prefs.theme });
  },
  airQuality: null,
  setAirQuality: (data) => set({ airQuality: data }),
  isOnboarded: loadOnboarded(),
  setOnboarded: (val) => {
    try {
      localStorage.setItem(ONBOARDED_KEY, String(val));
    } catch {
      // ignore
    }
    set({ isOnboarded: val });
  },
  sidebarOpen: true,
  setSidebarOpen: (val) => set({ sidebarOpen: val }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  theme: initialPrefs.theme || 'dark',
  setTheme: (theme) => {
    const updated = { ...get().preferences, theme };
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
    set({ theme, preferences: updated });
  },
  toggleTheme: () => {
    const next = get().theme === 'dark' ? 'light' : 'dark';
    get().setTheme(next);
  },
  savedRecommendations: loadSavedRecommendations(),
  toggleSaveRecommendation: (rec) => {
    const current = get().savedRecommendations;
    const exists = current.some((r) => r.title === rec.title);
    const updated = exists
      ? current.filter((r) => r.title !== rec.title)
      : [rec, ...current];
    try {
      localStorage.setItem(SAVED_RECS_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
    set({ savedRecommendations: updated });
  },
  clearAllData: () => {
    try {
      localStorage.removeItem(PREFS_KEY);
      localStorage.removeItem(ONBOARDED_KEY);
      localStorage.removeItem(SAVED_RECS_KEY);
    } catch {
      // ignore
    }
    set({
      preferences: defaultPreferences,
      isOnboarded: false,
      savedRecommendations: [],
      theme: 'dark',
    });
  },
}));
