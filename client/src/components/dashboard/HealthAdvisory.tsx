import React from 'react';
import { ShieldAlert, CheckCircle2, AlertTriangle, Clock, Database } from 'lucide-react';
import GlassCard from '../ui/GlassCard';
import Badge from '../ui/Badge';
import { formatDateTime } from '../../utils/format';

interface HealthAdvisoryProps {
  aqi: number;
  advisory: string;
  source: string;
  timestamp: string;
  isSimulated: boolean;
}

export const HealthAdvisory: React.FC<HealthAdvisoryProps> = ({
  aqi,
  advisory,
  source,
  timestamp,
  isSimulated,
}) => {
  const isSevere = aqi > 150;
  const isModerate = aqi > 50 && aqi <= 150;
  const Icon = isSevere ? ShieldAlert : isModerate ? AlertTriangle : CheckCircle2;
  const iconColor = isSevere
    ? 'text-red-400'
    : isModerate
    ? 'text-amber-400'
    : 'text-emerald-400';

  return (
    <GlassCard className="flex flex-col justify-between">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Icon aria-hidden="true" className={`w-5 h-5 ${iconColor}`} />
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Health Advisory
            </h2>
          </div>
          <Badge variant={isSimulated ? 'warning' : 'success'}>
            {isSimulated ? 'Sample Data' : 'Measured Data'}
          </Badge>
        </div>

        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          {advisory}
        </p>

        <p className="text-xs text-slate-500 dark:text-slate-400 border-l-2 border-emerald-500/40 pl-3">
          Disclaimer: Informational guidance only—never a substitute for medical diagnosis. Seek medical help for persistent or severe respiratory symptoms and follow local public health advisories.
        </p>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <Database className="w-3.5 h-3.5 text-cyan-400" />
          Source: {source}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-emerald-400" />
          Updated: {formatDateTime(timestamp)}
        </span>
      </div>
    </GlassCard>
  );
};

export default HealthAdvisory;
