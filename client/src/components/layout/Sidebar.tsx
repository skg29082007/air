import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  MessageSquare,
  Calendar,
  Home,
  Navigation,
  Leaf,
  Users,
  Settings,
  Wind,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
} from 'lucide-react';
import clsx from 'clsx';
import { useAppStore } from '../../stores/appStore';
import { useTheme } from '../../hooks/useTheme';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/assistant', label: 'AI Assistant', icon: MessageSquare },
  { to: '/routine', label: 'Daily Routine', icon: Calendar },
  { to: '/indoor', label: 'Indoor Air', icon: Home },
  { to: '/travel', label: 'Travel Advisor', icon: Navigation },
  { to: '/sustainable', label: 'Sustainable Living', icon: Leaf },
  { to: '/community', label: 'Community Reports', icon: Users },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC = () => {
  const sidebarOpen = useAppStore((s) => s.sidebarOpen);
  const toggleSidebar = useAppStore((s) => s.toggleSidebar);
  const airQuality = useAppStore((s) => s.airQuality);
  const { theme, toggleTheme } = useTheme();

  return (
    <aside
      className={clsx(
        'hidden lg:flex flex-col shrink-0 h-screen sticky top-0 border-r border-slate-200 dark:border-white/10 bg-white/80 dark:bg-navy-900/90 backdrop-blur-xl transition-all duration-300 z-30',
        sidebarOpen ? 'w-64' : 'w-20'
      )}
    >
      {/* Brand */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-slate-200 dark:border-white/10">
        <Link to="/" className="flex items-center gap-3 overflow-hidden">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center shrink-0 shadow-md shadow-emerald-500/20">
            <Wind className="w-5 h-5 text-slate-950" />
          </div>
          {sidebarOpen && (
            <div className="truncate">
              <span className="font-bold text-base tracking-tight text-slate-900 dark:text-white">
                AirWise
              </span>
              <span className="text-emerald-500 font-bold text-base ml-1">AI</span>
            </div>
          )}
        </Link>
        <button
          onClick={toggleSidebar}
          aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          className="p-1.5 rounded-lg hover:bg-slate-200/70 dark:hover:bg-white/10 text-slate-500 dark:text-slate-400 transition-colors"
        >
          {sidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation */}
      <nav aria-label="Primary navigation" className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
                  isActive
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-white/5 border border-transparent'
                )
              }
            >
              <Icon className="w-5 h-5 shrink-0" />
              {sidebarOpen && <span className="truncate">{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom status + Theme */}
      <div className="p-3 border-t border-slate-200 dark:border-white/10 space-y-2">
        {sidebarOpen && airQuality && (
          <div className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
              <span className="truncate">{airQuality.city}</span>
              <span className="font-mono font-semibold text-emerald-500">{airQuality.aqi} AQI</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
              {airQuality.category}
            </p>
          </div>
        )}

        <button
          onClick={toggleTheme}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/10 transition-colors"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-cyan-600" />}
          {sidebarOpen && <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
