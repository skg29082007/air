import React, { useState } from 'react';
import { Users } from 'lucide-react';
import { CommunityReport } from '../../types';
import ReportCard from './ReportCard';
import EmptyState from '../ui/EmptyState';

interface ReportsListProps {
  reports: CommunityReport[];
}

const CATEGORIES = ['all', 'smog', 'burning', 'dust', 'industrial', 'traffic', 'other'];

export const ReportsList: React.FC<ReportsListProps> = ({ reports }) => {
  const [filter, setFilter] = useState('all');

  const filtered = [...reports]
    .filter((r) => filter === 'all' || r.category === filter)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter community reports by category">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            aria-pressed={filter === cat}
            onClick={() => setFilter(cat)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium capitalize border transition-colors ${
              filter === cat
                ? 'bg-emerald-500/15 border-emerald-500 text-emerald-500'
                : 'bg-white/70 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No Community Reports"
          description="No community observations match this filter yet. Submit a report to alert neighbors."
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((report) => (
            <ReportCard key={report.id} report={report} />
          ))}
        </div>
      )}
    </div>
  );
};

export default ReportsList;
