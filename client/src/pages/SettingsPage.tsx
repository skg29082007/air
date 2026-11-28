import { useState } from 'react';
import { Sun, Moon, Trash2, RotateCcw, Info } from 'lucide-react';
import PreferencesForm from '../components/settings/PreferencesForm';
import GlassCard from '../components/ui/GlassCard';
import Button from '../components/ui/Button';
import { useTheme } from '../hooks/useTheme';
import { useAppStore } from '../stores/appStore';

export default function SettingsPage() {
  const { theme, toggleTheme } = useTheme();
  const preferences = useAppStore((s) => s.preferences);
  const clearAllData = useAppStore((s) => s.clearAllData);
  const setOnboarded = useAppStore((s) => s.setOnboarded);
  const [cleared, setCleared] = useState(false);

  const handleClear = () => {
    clearAllData();
    setCleared(true);
    setTimeout(() => setCleared(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          Settings & Personalization
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Manage your household profile, appearance, and local session data
        </p>
      </div>

      <PreferencesForm key={`${preferences.city}-${preferences.householdSize}-${preferences.commuteType}`} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <GlassCard className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold">Appearance Theme</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Currently using {theme} mode
            </p>
          </div>
          <Button variant="secondary" onClick={toggleTheme}>
            {theme === 'dark' ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" /> Switch to Light
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-cyan-500" /> Switch to Dark
              </>
            )}
          </Button>
        </GlassCard>

        <GlassCard className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold">Session & Onboarding</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {cleared ? 'Local preferences cleared.' : 'Reset guest data or re-run onboarding'}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => setOnboarded(false)}>
              <RotateCcw className="w-3.5 h-3.5" /> Wizard
            </Button>
            <Button variant="danger" size="sm" onClick={handleClear}>
              <Trash2 className="w-3.5 h-3.5" /> Clear
            </Button>
          </div>
        </GlassCard>
      </div>

      <GlassCard className="flex items-start gap-3">
        <Info className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 space-y-1">
          <div className="font-semibold text-slate-900 dark:text-white">
            About AirWise AI v1.0.0
          </div>
          <p>
            Built for PromptWars Challenge 6 — Urban Air Quality Assistant. Environmental data is fetched from WAQI / Open-Meteo when available or clearly labeled as sample demonstration data. AI-generated advice is informational and does not constitute medical diagnosis.
          </p>
        </div>
      </GlassCard>
    </div>
  );
}
