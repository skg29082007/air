import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { defaultPreferences, useAppStore } from '../stores/appStore';
import { fetchAirQuality } from '../services/api';

describe('AppStore & API Service', () => {
  beforeEach(() => {
    useAppStore.getState().clearAllData();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('persists preferences, theme toggles, and saved recommendations', () => {
    const store = useAppStore.getState();
    store.setPreferences({ ...defaultPreferences, city: 'London', householdSize: 4 });
    expect(useAppStore.getState().preferences.city).toBe('London');

    store.toggleTheme();
    expect(useAppStore.getState().theme).toBe('light');

    const rec = {
      id: 'rec-1',
      title: 'Carpool Today',
      category: 'transport' as const,
      priority: 'high' as const,
      action: 'Share your commute.',
      reason: 'Reduces emissions.',
      impact: 'Lower CO2',
      timeOfDay: 'Morning',
      icon: 'users',
    };

    store.toggleSaveRecommendation(rec);
    expect(useAppStore.getState().savedRecommendations).toHaveLength(1);
    store.toggleSaveRecommendation(rec);
    expect(useAppStore.getState().savedRecommendations).toHaveLength(0);

    store.clearAllData();
    expect(useAppStore.getState().preferences.city).toBe(defaultPreferences.city);
    expect(useAppStore.getState().isOnboarded).toBe(false);
  });

  it('api client handles network failures gracefully without throwing', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Connection refused')));
    const res = await fetchAirQuality('London');
    expect(res.success).toBe(false);
    expect(res.error).toContain('Connection refused');
  });
});
