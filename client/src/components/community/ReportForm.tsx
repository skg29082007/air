import React, { useState } from 'react';
import { MapPin, Send, Image, CheckCircle2 } from 'lucide-react';
import { ReportCategory } from '../../types';
import GlassCard from '../ui/GlassCard';
import Input from '../ui/Input';
import Button from '../ui/Button';

interface ReportFormProps {
  onSubmit: (report: {
    category: ReportCategory;
    location: string;
    description: string;
    imageUrl?: string;
  }) => Promise<boolean>;
  loading: boolean;
}

export const ReportForm: React.FC<ReportFormProps> = ({ onSubmit, loading }) => {
  const [category, setCategory] = useState<ReportCategory>('smog');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitted(false);

    if (location.trim().length < 2) {
      setError('Please enter a valid neighborhood or street location.');
      return;
    }
    if (description.trim().length < 5) {
      setError('Please describe what you observe (at least 5 characters).');
      return;
    }

    const ok = await onSubmit({
      category,
      location: location.trim(),
      description: description.trim(),
      imageUrl: imageUrl.trim() || undefined,
    });

    if (ok) {
      setLocation('');
      setDescription('');
      setImageUrl('');
      setSubmitted(true);
    } else {
      setError('Failed to submit report. Please check your inputs and try again.');
    }
  };

  return (
    <GlassCard>
      <h3 className="text-base font-semibold mb-4">Report Local Pollution Observation</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="report-category"
            className="block text-xs font-medium uppercase tracking-wider text-slate-600 dark:text-slate-400"
          >
            Pollution Category
          </label>
          <select
            id="report-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as ReportCategory)}
            className="w-full rounded-xl bg-white dark:bg-navy-800 border border-slate-300 dark:border-white/10 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
          >
            <option value="smog">Visible Dense Smog / Haze</option>
            <option value="burning">Waste / Leaf Burning</option>
            <option value="dust">Heavy Construction / Road Dust</option>
            <option value="industrial">Industrial Smoke / Odor</option>
            <option value="traffic">Severe Traffic Exhaust</option>
            <option value="other">Other Pollution Event</option>
          </select>
        </div>

        <Input
          label="Location / Landmark"
          icon={MapPin}
          placeholder="e.g., Oak Street & 4th Ave"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          required
        />

        <div className="space-y-1.5">
          <label
            htmlFor="report-description"
            className="block text-xs font-medium uppercase tracking-wider text-slate-600 dark:text-slate-400"
          >
            Observation Description
          </label>
          <textarea
            id="report-description"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe visibility, smoke source, odor, or time observed..."
            required
            className="w-full rounded-xl bg-white dark:bg-white/5 border border-slate-300 dark:border-white/10 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
          />
        </div>

        <Input
          label="Optional Photo URL"
          icon={Image}
          placeholder="https://example.com/photo.jpg (optional)"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          type="url"
        />

        {error && <p role="alert" className="text-xs text-red-400">{error}</p>}
        {submitted && (
          <div role="status" aria-live="polite" className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-3 py-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            Report submitted as an unverified community observation.
          </div>
        )}

        <Button type="submit" loading={loading} className="w-full">
          <Send className="w-4 h-4" /> Submit Community Report
        </Button>
      </form>
    </GlassCard>
  );
};

export default ReportForm;
