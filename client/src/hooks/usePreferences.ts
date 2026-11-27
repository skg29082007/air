import { getOrCreateUserId, useAppStore } from '../stores/appStore';
import { savePreferencesToServer } from '../services/api';
import { UserPreferences } from '../types';

export function usePreferences() {
  const preferences = useAppStore((s) => s.preferences);
  const setPreferences = useAppStore((s) => s.setPreferences);
  const isOnboarded = useAppStore((s) => s.isOnboarded);
  const setOnboarded = useAppStore((s) => s.setOnboarded);

  const savePreferences = async (next: UserPreferences) => {
    setPreferences(next);
    const userId = getOrCreateUserId();
    await savePreferencesToServer(userId, next);
  };

  return { preferences, savePreferences, isOnboarded, setOnboarded };
}
