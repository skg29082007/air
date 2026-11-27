import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Wind,
  LayoutDashboard,
  MessageSquare,
  Calendar,
  Home,
  Navigation,
  Users,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  MapPin,
  Leaf,
} from 'lucide-react';
import Button from '../components/ui/Button';

const features = [
  {
    icon: LayoutDashboard,
    title: 'Live Air Quality Intelligence',
    description: 'Real-time AQI, PM2.5/PM10 breakdown, 5-day forecast, and city-to-city comparison with transparent source attribution.',
  },
  {
    icon: MessageSquare,
    title: 'AI Personal Advisor',
    description: 'Ask anything about winter smog, outdoor safety, or household emissions and get clear, location-aware guidance.',
  },
  {
    icon: Calendar,
    title: 'Smart Daily Routine',
    description: 'Morning, afternoon, and evening schedules adapted to live pollution levels, work, school, and family needs.',
  },
  {
    icon: Home,
    title: 'Indoor Air Optimization',
    description: 'Evidence-based steps for HEPA sizing, smart ventilation windows, cooking exhaust, and dust control.',
  },
  {
    icon: Navigation,
    title: 'Pollution-Aware Travel',
    description: 'Compare walking, cycling, transit, carpooling, and driving across both emissions AND inhalation exposure.',
  },
  {
    icon: Users,
    title: 'Community Pollution Alerts',
    description: 'Report visible smog, waste burning, or heavy dust locally—clearly separated from verified sensor measurements.',
  },
];

const steps = [
  {
    num: '01',
    icon: MapPin,
    title: 'Set Your Location & Profile',
    desc: 'Enter your city or postal code, household size, and daily commute style in under 30 seconds.',
  },
  {
    num: '02',
    icon: Sparkles,
    title: 'Get Environmental Intelligence',
    desc: 'AirWise combines atmospheric measurements with structured AI reasoning tailored to current smog levels.',
  },
  {
    num: '03',
    icon: Leaf,
    title: 'Act Safer & Lower Emissions',
    desc: 'Follow time-boxed routines, choose lower-exposure commutes, and understand the impact of every choice.',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-navy-950 text-slate-900 dark:text-white overflow-hidden relative">
      <a
        href="#landing-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-xl focus:bg-emerald-500 focus:text-slate-950 focus:font-semibold"
      >
        Skip to main content
      </a>
      {/* Subtle atmospheric orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 w-[520px] h-[520px] rounded-full bg-emerald-500/10 blur-[120px]" />
        <div className="absolute top-1/3 -right-40 w-[460px] h-[460px] rounded-full bg-cyan-500/10 blur-[120px]" />
      </div>

      {/* Top Nav */}
      <header className="relative z-10 max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Wind className="w-5 h-5 text-slate-950" />
          </div>
          <span className="font-bold text-lg tracking-tight">
            AirWise <span className="text-emerald-400">AI</span>
          </span>
        </div>

        <nav aria-label="Primary landing navigation" className="flex items-center gap-3">
          <Link to="/dashboard">
            <Button variant="ghost" size="sm">Dashboard</Button>
          </Link>
          <Link to="/assistant">
            <Button size="sm">
              Launch App <ArrowRight aria-hidden="true" className="w-4 h-4" />
            </Button>
          </Link>
        </nav>
      </header>

      {/* Hero Section */}
      <main id="landing-main">
      <section className="relative z-10 max-w-7xl mx-auto px-6 pt-14 pb-24 lg:pt-24 lg:pb-28">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-500 text-xs font-medium"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Urban Air Intelligence for Winter Smog & Daily Living
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.05 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1]"
          >
            Breathe Smarter with{' '}
            <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
              AirWise AI
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed"
          >
            Navigate severe winter smog and urban air pollution with personalized daily routines,
            indoor air guidance, exposure-aware travel comparisons, and community reporting—all in
            one environmental intelligence platform.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="flex flex-wrap items-center justify-center gap-4 pt-2"
          >
            <Link to="/dashboard">
              <Button size="lg">
                Get Started <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link to="/assistant">
              <Button variant="secondary" size="lg">
                <MessageSquare className="w-4 h-4 text-emerald-400" />
                Ask AI Assistant
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold">
            Complete Environmental Intelligence
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2 max-w-xl mx-auto">
            Every recommendation explains how it lowers exposure or reduces emissions—grounded in transparent air quality data.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, idx) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                className="glass-card p-6 hover:border-emerald-500/40 transition-colors"
              >
                <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-emerald-400" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {f.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-20">
        <div className="glass-card p-8 sm:p-12">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold">How AirWise Works</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
              Built for families, commuters, and communities facing seasonal pollution spikes.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.num} className="relative space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                      {s.num}
                    </span>
                    <Icon className="w-5 h-5 text-cyan-400" />
                  </div>
                  <h3 className="text-lg font-semibold">{s.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {s.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-slate-200 dark:border-white/10 py-8 px-6 text-center text-xs text-slate-500 dark:text-slate-400">
        <p>
          AirWise AI — Environmental Intelligence Platform. Provides informational guidance, not medical diagnoses. Always follow local public health advisories.
        </p>
      </footer>
    </div>
  );
}
