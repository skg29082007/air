import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  MessageSquare,
  Calendar,
  Navigation,
  Users,
} from 'lucide-react';
import clsx from 'clsx';

const mobileItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/assistant', label: 'AI Chat', icon: MessageSquare },
  { to: '/routine', label: 'Routine', icon: Calendar },
  { to: '/travel', label: 'Travel', icon: Navigation },
  { to: '/community', label: 'Community', icon: Users },
];

export const MobileNav: React.FC = () => {
  return (
    <nav aria-label="Mobile quick navigation" className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-slate-200 dark:border-white/10 bg-white/95 dark:bg-navy-900/95 backdrop-blur-xl px-2 py-1.5">
      <div className="flex items-center justify-around">
        {mobileItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                clsx(
                  'flex flex-col items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-medium transition-colors',
                  isActive
                    ? 'text-emerald-500'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                )
              }
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};

export default MobileNav;
