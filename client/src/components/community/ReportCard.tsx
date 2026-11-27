import React, { useState } from 'react';
import {
  CloudFog,
  Flame,
  Wind,
  Factory,
  Car,
  AlertCircle,
  ThumbsUp,
  MapPin,
  Clock,
} from 'lucide-react';
import { CommunityReport } from '../../types';
import GlassCard from '../ui/GlassCard';
import Badge from '../ui/Badge';
import { formatDateTime } from '../../utils/format';

interface ReportCardProps {
  report: CommunityReport;
}

const categoryIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  smog: CloudFog,
  burning: Flame,
  dust: Wind,
  industrial: Factory,
  traffic: Car,
  other: AlertCircle,
};

export const ReportCard: React.FC<ReportCardProps> = ({ report }) => {
  const [votes, setVotes] = useState(report.upvotes || 0);
  const [voted, setVoted] = useState(false);

  const Icon = categoryIcons[report.category] || AlertCircle;

  const handleUpvote = () => {
    if (voted) {
      setVotes((v) => Math.max(0, v - 1));
      setVoted(false);
    } else {
      setVotes((v) => v + 1);
      setVoted(true);
    }
  };

  return (
    <GlassCard className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center">
            <Icon className="w-4 h-4 text-amber-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white">
                {report.category}
              </span>
              <Badge variant={report.verified ? 'success' : 'warning'}>
                {report.verified ? 'Verified Sensor' : 'User Observation'}
              </Badge>
            </div>
            <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              <MapPin className="w-3 h-3" />
              <span>{report.location}</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleUpvote}
          aria-pressed={voted}
          aria-label={`Upvote report at ${report.location}, current votes ${votes}`}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
            voted
              ? 'bg-emerald-500/15 border-emerald-500 text-emerald-400'
              : 'bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-emerald-500/40'
          }`}
        >
          <ThumbsUp aria-hidden="true" className="w-3.5 h-3.5" />
          <span>{votes}</span>
        </button>
      </div>

      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
        {report.description}
      </p>

      {report.imageUrl && /^https?:\/\//i.test(report.imageUrl) && (
        <img
          src={report.imageUrl}
          alt={`Observation at ${report.location}`}
          className="w-full h-40 object-cover rounded-xl border border-slate-200 dark:border-white/10"
        />
      )}

      <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
        <Clock className="w-3 h-3" />
        <span>Reported {formatDateTime(report.timestamp)}</span>
      </div>
    </GlassCard>
  );
};

export default ReportCard;
