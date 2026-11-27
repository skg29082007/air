import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { AlertTriangle, X } from 'lucide-react';
import Sidebar from './Sidebar';
import Header from './Header';
import MobileNav from './MobileNav';
import OnboardingFlow from '../onboarding/OnboardingFlow';
import { useAppStore } from '../../stores/appStore';
import { useTheme } from '../../hooks/useTheme';

interface LayoutProps {
  children?: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  useTheme();
  const isOnboarded = useAppStore((s) => s.isOnboarded);
  const airQuality = useAppStore((s) => s.airQuality);
  const preferences = useAppStore((s) => s.preferences);
  const [alertDismissed, setAlertDismissed] = useState(false);

  const showHighAqiAlert =
    !alertDismissed &&
    preferences.notifications &&
    airQuality &&
    airQuality.aqi > 150;

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-navy-950 text-slate-900 dark:text-slate-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-xl focus:bg-emerald-500 focus:text-slate-950 focus:font-semibold focus:shadow-lg"
      >
        Skip to main content
      </a>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />

        {showHighAqiAlert && (
          <div
            role="status"
            aria-live="polite"
            className="bg-amber-500/15 border-b border-amber-500/30 px-4 py-2.5 flex items-center justify-between gap-3 text-xs sm:text-sm text-amber-800 dark:text-amber-300"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle aria-hidden="true" className="w-4 h-4 shrink-0 text-amber-500" />
              <span>
                <strong>Air Quality Alert ({airQuality.city}):</strong> Current AQI is{' '}
                <strong>{airQuality.aqi}</strong> ({airQuality.category}). Limit strenuous outdoor exposure and use indoor air filtration.
              </span>
            </div>
            <button
              onClick={() => setAlertDismissed(true)}
              aria-label="Dismiss air quality alert"
              className="p-1 rounded hover:bg-amber-500/20 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 lg:pb-8 max-w-7xl w-full mx-auto focus:outline-none"
        >
          {children || <Outlet />}
        </main>
      </div>
      <MobileNav />
      {!isOnboarded && <OnboardingFlow />}
    </div>
  );
};

export default Layout;
