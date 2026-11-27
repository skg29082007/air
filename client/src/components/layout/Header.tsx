import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Menu,
  X,
  Wind,
  Sun,
  Moon,
  LayoutDashboard,
  MessageSquare,
  Calendar,
  Home,
  Navigation,
  Leaf,
  Users,
  Settings,
} from 'lucide-react';
import clsx from 'clsx';
import { useTheme } from '../../hooks/useTheme';
import { useAppStore } from '../../stores/appStore';

const drawerItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/assistant', label: 'AI Assistant', icon: MessageSquare },
  { to: '/routine', label: 'Daily Routine', icon: Calendar },
  { to: '/indoor', label: 'Indoor Air', icon: Home },
  { to: '/travel', label: 'Travel Advisor', icon: Navigation },
  { to: '/sustainable', label: 'Sustainable Living', icon: Leaf },
  { to: '/community', label: 'Community Reports', icon: Users },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export const Header: React.FC = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const airQuality = useAppStore((s) => s.airQuality);

  return (
    <>
      <header className="lg:hidden sticky top-0 z-30 h-14 px-4 flex items-center justify-between border-b border-slate-200 dark:border-white/10 bg-white/90 dark:bg-navy-900/90 backdrop-blur-xl">
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation menu"
            className="p-2 -ml-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/10"
          >
            <Menu className="w-5 h-5" />
          </button>
          <Link to="/" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center">
              <Wind className="w-4 h-4 text-slate-950" />
            </div>
            <span className="font-bold text-sm text-slate-900 dark:text-white">
              AirWise <span className="text-emerald-500">AI</span>
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          {airQuality && (
            <span className="text-xs font-mono px-2 py-1 rounded-full bg-emerald-500/15 text-emerald-500 border border-emerald-500/30">
              {airQuality.aqi} AQI
            </span>
          )}
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/10"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Mobile slide-over drawer */}
      {drawerOpen && (
        <div role="dialog" aria-modal="true" aria-label="Navigation drawer" className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-white dark:bg-navy-900 border-r border-slate-200 dark:border-white/10 h-full p-4 flex flex-col z-10">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center">
                  <Wind className="w-4 h-4 text-slate-950" />
                </div>
                <span className="font-bold text-slate-900 dark:text-white">
                  AirWise <span className="text-emerald-500">AI</span>
                </span>
              </div>
              <button
                onClick={() => setDrawerOpen(false)}
                aria-label="Close menu"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200/70 dark:hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto py-4 space-y-1">
              {drawerItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setDrawerOpen(false)}
                    className={({ isActive }) =>
                      clsx(
                        'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5'
                      )
                    }
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>
        </div>
      )}
    </>
  );
};

export default Header;
