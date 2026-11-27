import React from 'react';
import { MessageCircleQuestion } from 'lucide-react';

interface SuggestedQuestionsProps {
  onSelect: (question: string) => void;
}

const QUESTIONS = [
  'Is it safe to go outside today?',
  'What should my family do during severe smog?',
  'How can I reduce pollution exposure while commuting?',
  'What can I do to improve indoor air quality?',
  'Suggest an eco-friendly routine for today.',
  "How can I reduce my household's carbon emissions?",
];

export const SuggestedQuestions: React.FC<SuggestedQuestionsProps> = ({ onSelect }) => {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        <MessageCircleQuestion className="w-4 h-4 text-emerald-400" />
        Suggested Questions
      </div>
      <div className="grid grid-cols-1 gap-2">
        {QUESTIONS.map((q) => (
          <button
            key={q}
            onClick={() => onSelect(q)}
            className="text-left p-3 rounded-xl bg-white/80 dark:bg-white/5 hover:bg-emerald-500/10 border border-slate-200 dark:border-white/10 hover:border-emerald-500/40 text-xs sm:text-sm text-slate-700 dark:text-slate-200 transition-all"
          >
            {q}
          </button>
        ))}
      </div>
    </div>
  );
};

export default SuggestedQuestions;
