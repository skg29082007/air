import React from 'react';
import { Sunrise, Sun, Moon } from 'lucide-react';
import { DailyRoutine } from '../../types';
import TimeBlock from './TimeBlock';

interface RoutinePlannerProps {
  routine: DailyRoutine;
}

export const RoutinePlanner: React.FC<RoutinePlannerProps> = ({ routine }) => {
  const sections = [
    { key: 'morning', title: 'Morning', icon: Sunrise, color: 'text-amber-400', items: routine.morning },
    { key: 'afternoon', title: 'Afternoon', icon: Sun, color: 'text-cyan-400', items: routine.afternoon },
    { key: 'evening', title: 'Evening', icon: Moon, color: 'text-purple-400', items: routine.evening },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {sections.map((sec) => {
        const Icon = sec.icon;
        return (
          <div key={sec.key} className="space-y-4">
            <div className="flex items-center gap-2.5 px-1">
              <Icon className={`w-5 h-5 ${sec.color}`} />
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                {sec.title}
              </h3>
            </div>
            <div className="space-y-4">
              {sec.items.map((item, idx) => (
                <TimeBlock key={`${sec.key}-${idx}`} item={item} index={idx} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default RoutinePlanner;
