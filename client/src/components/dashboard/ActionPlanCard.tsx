import React from 'react';
import { Sparkles, Bookmark, BookmarkCheck } from 'lucide-react';
import { Recommendation } from '../../types';
import GlassCard from '../ui/GlassCard';
import Badge from '../ui/Badge';
import LoadingSpinner from '../ui/LoadingSpinner';

interface ActionPlanCardProps {
  city: string;
  aqi: number;
  recommendations: Recommendation[];
  savedRecommendations: Recommendation[];
  loading: boolean;
  onToggleSave: (rec: Recommendation) => void;
}

export const ActionPlanCard: React.FC<ActionPlanCardProps> = ({
  city,
  aqi,
  recommendations,
  savedRecommendations,
  loading,
  onToggleSave,
}) => {
  return (
    <GlassCard>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <Sparkles aria-hidden="true" className="w-5 h-5 text-emerald-400" />
          <div>
            <h2 className="text-base font-semibold">Personalized AI Action Plan</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tailored to {city} (AQI {aqi}) and your household profile
            </p>
          </div>
        </div>
        <Badge variant="info">AI-Generated</Badge>
      </div>

      {loading ? (
        <LoadingSpinner size="sm" label="Generating personalized recommendations..." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {recommendations.map((rec) => {
            const isSaved = savedRecommendations.some((s) => s.title === rec.title);
            return (
              <div
                key={rec.id}
                className="p-4 rounded-xl bg-slate-100/80 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Badge
                      variant={
                        rec.priority === 'high'
                          ? 'danger'
                          : rec.priority === 'medium'
                          ? 'warning'
                          : 'success'
                      }
                    >
                      {rec.priority} • {rec.timeOfDay}
                    </Badge>
                    <button
                      type="button"
                      aria-pressed={isSaved}
                      aria-label={isSaved ? `Remove ${rec.title} from saved actions` : `Save ${rec.title}`}
                      onClick={() => onToggleSave(rec)}
                      className="p-1 rounded-lg text-slate-400 hover:text-emerald-400 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                    >
                      {isSaved ? (
                        <BookmarkCheck aria-hidden="true" className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Bookmark aria-hidden="true" className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  <h3 className="font-semibold text-sm text-slate-900 dark:text-white">
                    {rec.title}
                  </h3>
                  <p className="text-xs text-slate-700 dark:text-slate-300">
                    <strong>Action:</strong> {rec.action}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    <strong>Why:</strong> {rec.reason}
                  </p>
                </div>
                <div className="pt-2 border-t border-slate-200 dark:border-white/10 text-[11px] text-emerald-600 dark:text-emerald-400">
                  Direct Impact: {rec.impact}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </GlassCard>
  );
};

export default ActionPlanCard;
