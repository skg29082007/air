import React, { useEffect, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { fetchCommunityReports, submitCommunityReport } from '../services/api';
import { getOrCreateUserId } from '../stores/appStore';
import { CommunityReport, ReportCategory } from '../types';
import ReportForm from '../components/community/ReportForm';
import ReportsList from '../components/community/ReportsList';
import GlassCard from '../components/ui/GlassCard';
import LoadingSpinner from '../components/ui/LoadingSpinner';

export default function CommunityPage() {
  const [reports, setReports] = useState<CommunityReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      const res = await fetchCommunityReports();
      if (!cancelled && res.success && res.data) {
        setReports(res.data);
      }
      if (!cancelled) setLoading(false);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleCreate = async (payload: {
    category: ReportCategory;
    location: string;
    description: string;
    imageUrl?: string;
  }) => {
    setSubmitting(true);
    const res = await submitCommunityReport({
      ...payload,
      userId: getOrCreateUserId(),
    });
    setSubmitting(false);

    if (res.success && res.data) {
      setReports((prev) => [res.data!, ...prev]);
      return true;
    }
    return false;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          Community Pollution Reports
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Neighborhood-level visibility into visible smog, waste burning, and construction dust
        </p>
      </div>

      <GlassCard className="border-amber-500/30 bg-amber-500/5 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300">
          <strong>Data Distinction Notice:</strong> User-submitted reports below are community observations and are{' '}
          <strong>not verified sensor measurements</strong>. Always cross-check verified AQI readings on the Dashboard before making health decisions.
        </p>
      </GlassCard>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-1">
          <ReportForm onSubmit={handleCreate} loading={submitting} />
        </div>
        <div className="lg:col-span-2">
          {loading ? (
            <LoadingSpinner size="md" label="Loading community reports..." />
          ) : (
            <ReportsList reports={reports} />
          )}
        </div>
      </div>
    </div>
  );
}
