import React, { useState } from 'react';
import { IndoorTip } from '../../types';
import RoomCard from './RoomCard';

interface IndoorTipsProps {
  tips: IndoorTip[];
}

const CATEGORIES = ['All', 'Ventilation', 'Purification', 'Reduction', 'Maintenance'];

export const IndoorTips: React.FC<IndoorTipsProps> = ({ tips }) => {
  const [selected, setSelected] = useState('All');

  const filtered =
    selected === 'All' ? tips : tips.filter((t) => t.category.toLowerCase() === selected.toLowerCase());

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter indoor tips by category">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            aria-pressed={selected === cat}
            onClick={() => setSelected(cat)}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium border transition-all ${
              selected === cat
                ? 'bg-emerald-500/15 border-emerald-500 text-emerald-500'
                : 'bg-white/70 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-emerald-500/30'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((tip) => (
          <RoomCard key={tip.id} tip={tip} />
        ))}
      </div>
    </div>
  );
};

export default IndoorTips;
