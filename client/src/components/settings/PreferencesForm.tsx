import React, { useEffect, useState } from 'react';
import { CheckCircle2, Save } from 'lucide-react';
import { usePreferences } from '../../hooks/usePreferences';
import { CommuteType, LifestyleType, UserPreferences } from '../../types';
import GlassCard from '../ui/GlassCard';
import Input from '../ui/Input';
import Button from '../ui/Button';

const OUTDOOR_OPTIONS = ['running', 'walking', 'cycling', 'sports', 'gardening'];
const INDOOR_OPTIONS = ['ventilation', 'dust', 'smoke', 'allergens', 'humidity'];

export const PreferencesForm: React.FC = () => {
  const { preferences, savePreferences } = usePreferences();
  const [form, setForm] = useState<UserPreferences>(preferences);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);

  useEffect(() => {
    setForm(preferences);
  }, [preferences]);

  const toggleItem = (list: string[], value: string) =>
    list.includes(value) ? list.filter((i) => i !== value) : [...list, value];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(false);
    await savePreferences(form);
    setSaving(false);
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 3500);
  };

  return (
    <GlassCard>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="City or Postal Code"
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            required
          />
          <Input
            label="Household Size"
            type="number"
            min={1}
            max={20}
            value={form.householdSize}
            onChange={(e) =>
              setForm({ ...form, householdSize: Math.max(1, Number(e.target.value) || 1) })
            }
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="settings-commute"
              className="block text-xs font-medium uppercase tracking-wider text-slate-600 dark:text-slate-400"
            >
              Primary Commute Type
            </label>
            <select
              id="settings-commute"
              value={form.commuteType}
              onChange={(e) => setForm({ ...form, commuteType: e.target.value as CommuteType })}
              className="w-full rounded-xl bg-white dark:bg-navy-800 border border-slate-300 dark:border-white/10 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
            >
              <option value="public-transport">Public Transport</option>
              <option value="car">Private Car / Carpool</option>
              <option value="bicycle">Bicycle</option>
              <option value="walk">Walking</option>
              <option value="motorcycle">Motorcycle</option>
              <option value="remote">Remote / Work from Home</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Lifestyle Activity Level
            </label>
            <div className="grid grid-cols-3 gap-2 pt-0.5">
              {(['active', 'moderate', 'sedentary'] as LifestyleType[]).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setForm({ ...form, lifestyle: lvl })}
                  className={`py-2 px-3 rounded-xl text-xs font-medium capitalize border transition-all ${
                    form.lifestyle === lvl
                      ? 'bg-emerald-500/15 border-emerald-500 text-emerald-500'
                      : 'bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-medium uppercase tracking-wider text-slate-600 dark:text-slate-400">
            Outdoor Activity Preferences
          </label>
          <div className="flex flex-wrap gap-2">
            {OUTDOOR_OPTIONS.map((opt) => {
              const checked = form.outdoorPreferences.includes(opt);
              return (
                <label
                  key={opt}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs capitalize border cursor-pointer transition-colors ${
                    checked
                      ? 'bg-emerald-500/15 border-emerald-500 text-emerald-500'
                      : 'bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      setForm({
                        ...form,
                        outdoorPreferences: toggleItem(form.outdoorPreferences, opt),
                      })
                    }
                    className="sr-only"
                  />
                  {opt}
                </label>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-medium uppercase tracking-wider text-slate-600 dark:text-slate-400">
            Indoor Air Quality Concerns
          </label>
          <div className="flex flex-wrap gap-2">
            {INDOOR_OPTIONS.map((opt) => {
              const checked = form.indoorConcerns.includes(opt);
              return (
                <label
                  key={opt}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs capitalize border cursor-pointer transition-colors ${
                    checked
                      ? 'bg-cyan-500/15 border-cyan-500 text-cyan-500'
                      : 'bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      setForm({
                        ...form,
                        indoorConcerns: toggleItem(form.indoorConcerns, opt),
                      })
                    }
                    className="sr-only"
                  />
                  {opt}
                </label>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-white/10">
          <div>
            <label htmlFor="settings-notifications" className="text-sm font-medium block cursor-pointer">
              High-AQI Alert Banners
            </label>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Show a safety notification banner when local AQI exceeds 150
            </div>
          </div>
          <input
            id="settings-notifications"
            type="checkbox"
            checked={form.notifications}
            onChange={(e) => setForm({ ...form, notifications: e.target.checked })}
            className="w-5 h-5 accent-emerald-500 rounded cursor-pointer"
          />
        </div>

        <div className="flex items-center justify-between gap-4">
          {savedMsg ? (
            <span role="status" aria-live="polite" className="inline-flex items-center gap-1.5 text-xs text-emerald-400">
              <CheckCircle2 className="w-4 h-4" /> Preferences saved successfully.
            </span>
          ) : (
            <span className="text-xs text-slate-500 dark:text-slate-400">
              No sensitive medical information is stored.
            </span>
          )}
          <Button type="submit" loading={saving}>
            <Save className="w-4 h-4" /> Save Preferences
          </Button>
        </div>
      </form>
    </GlassCard>
  );
};

export default PreferencesForm;
