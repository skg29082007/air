import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/layout/Layout';
import ErrorBoundary from './components/ui/ErrorBoundary';
import LoadingSpinner from './components/ui/LoadingSpinner';
import { useTheme } from './hooks/useTheme';

const LandingPage = lazy(() => import('./pages/LandingPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const AssistantPage = lazy(() => import('./pages/AssistantPage'));
const RoutinePage = lazy(() => import('./pages/RoutinePage'));
const IndoorPage = lazy(() => import('./pages/IndoorPage'));
const TravelPage = lazy(() => import('./pages/TravelPage'));
const SustainablePage = lazy(() => import('./pages/SustainablePage'));
const CommunityPage = lazy(() => import('./pages/CommunityPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));

function App() {
  useTheme();

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Suspense fallback={<LoadingSpinner size="lg" label="Loading AirWise AI..." className="min-h-screen" />}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route element={<Layout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/assistant" element={<AssistantPage />} />
              <Route path="/routine" element={<RoutinePage />} />
              <Route path="/indoor" element={<IndoorPage />} />
              <Route path="/travel" element={<TravelPage />} />
              <Route path="/sustainable" element={<SustainablePage />} />
              <Route path="/community" element={<CommunityPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
