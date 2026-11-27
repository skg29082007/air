import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Wind, MapPin, Users, Sparkles, ArrowRight, Check } from 'lucide-react';
import { usePreferences } from '../../hooks/usePreferences';
import { CommuteType, LifestyleType, UserPreferences } from '../../types';
import Button from '../ui/Button';
import Input from '../ui/Input';

const OUTDOOR_OPTIONS = ['walking', 'running', 'cycling', 'gardening', 'sports'];
const INDOOR_OPTIONS = ['ventilation', 'dust', 'smoke', 'allergens', 'humidity'];

export const OnboardingFlow: React.FC = () => {
  const { preferences, savePreferences, setOnboarded } = usePreferences();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<UserPreferences>(preferences);

  const toggleItem = (list: string[], value: string): string[] =>
    list.includes(value) ? list.filter((i) => i !== value) : [...list, value];

  const handleFinish = async () => {
    await savePreferences(form);
    setOnboarded(true);
  };

  const handleSkip = () => {
    setOnboarded(true);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleSkip();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/85 backdrop-blur-md"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-lg rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-white/15 p-6 sm:p-8 shadow-2xl"
      >
        {/* Progress Dots */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className={`h-2 rounded-full transition-all ${
                  i === step
                    ? 'w-8 bg-emerald-500'
                    : i < step
                    ? 'w-2 bg-emerald-500/60'
                    : 'w-2 bg-slate-300 dark:bg-white/15'
                }`}
              />
            ))}
          </div>
          <button
            onClick={handleSkip}
            className="text-xs text-slate-500 dark:text-slate-400 hover:text-emerald-500 transition-colors"
          >
            Skip setup
          </button>
        </div>

        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div
              key="step-0"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              className="space-y-5"
            >
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center">
                <Wind className="w-6 h-6 text-slate-950" />
              </div>
              <div>
                <h2 id="onboarding-title" className="text-2xl font-bold text-slate-900 dark:text-white">
                  Welcome to AirWise AI
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Tell us your city so we can tailor live air quality intelligence, daily routines, and low-emission guidance. No sensitive medical data is collected.
                </p>
              </div>
              <Input
                label="Your City or Postal Code"
                icon={MapPin}
                placeholder="e.g., New Delhi, Lahore, London, 110001"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
            </motion.div>
          )}

          {step === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              className="space-y-5"
            >
              <div className="w-12 h-12 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center">
                <Users className="w-6 h-6 text-cyan-400" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  Household & Daily Commute
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Helps personalize travel exposure warnings and indoor air routines.
                </p>
              </div>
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
              <div className="space-y-1.5">
                <label
                  htmlFor="onboarding-commute"
                  className="block text-xs font-medium uppercase tracking-wider text-slate-600 dark:text-slate-400"
                >
                  Primary Commute Mode
                </label>
                <select
                  id="onboarding-commute"
                  value={form.commuteType}
                  onChange={(e) => setForm({ ...form, commuteType: e.target.value as CommuteType })}
                  className="w-full rounded-xl bg-white dark:bg-navy-800 border border-slate-300 dark:border-white/10 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                >
                  <option value="public-transport">Public Transport (Metro / Bus)</option>
                  <option value="car">Private Car / Carpool</option>
                  <option value="bicycle">Bicycle</option>
                  <option value="walk">Walking</option>
                  <option value="motorcycle">Motorcycle / Scooter</option>
                  <option value="remote">Work / Study from Home</option>
                </select>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              className="space-y-4"
            >
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  Lifestyle & Air Concerns
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Select what matters most to your daily routine.
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                  Activity Level
                </label>
                <div className="grid grid-cols-3 gap-2">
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

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                  Outdoor Preferences
                </label>
                <div className="flex flex-wrap gap-2">
                  {OUTDOOR_OPTIONS.map((opt) => {
                    const active = form.outdoorPreferences.includes(opt);
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            outdoorPreferences: toggleItem(form.outdoorPreferences, opt),
                          })
                        }
                        className={`px-3 py-1.5 rounded-full text-xs capitalize border transition-all ${
                          active
                            ? 'bg-emerald-500/15 border-emerald-500 text-emerald-500'
                            : 'bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                  Indoor Air Concerns
                </label>
                <div className="flex flex-wrap gap-2">
                  {INDOOR_OPTIONS.map((opt) => {
                    const active = form.indoorConcerns.includes(opt);
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            indoorConcerns: toggleItem(form.indoorConcerns, opt),
                          })
                        }
                        className={`px-3 py-1.5 rounded-full text-xs capitalize border transition-all ${
                          active
                            ? 'bg-cyan-500/15 border-cyan-500 text-cyan-500'
                            : 'bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step-3"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              className="space-y-4"
            >
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-emerald-400" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  Your AirWise Profile is Ready
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  You can update these preferences anytime in Settings.
                </p>
              </div>
              <div className="rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 p-4 text-sm space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Location</span>
                  <span className="font-medium">{form.city || 'New Delhi'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Household</span>
                  <span className="font-medium">{form.householdSize} member(s)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Commute</span>
                  <span className="font-medium capitalize">{form.commuteType.replace('-', ' ')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Lifestyle</span>
                  <span className="font-medium capitalize">{form.lifestyle}</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Actions */}
        <div className="flex items-center justify-between mt-8 pt-4 border-t border-slate-200 dark:border-white/10">
          {step > 0 ? (
            <Button variant="ghost" onClick={() => setStep((s) => s - 1)}>
              Back
            </Button>
          ) : (
            <div />
          )}

          {step < 3 ? (
            <Button
              onClick={() => setStep((s) => s + 1)}
              disabled={step === 0 && !form.city.trim()}
            >
              Continue <ArrowRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button onClick={handleFinish}>
              Launch Dashboard <Check className="w-4 h-4" />
            </Button>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default OnboardingFlow;
