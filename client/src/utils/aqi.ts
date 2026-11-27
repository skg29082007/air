import { AQICategory } from '../types';

export function getAQICategory(aqi: number): AQICategory {
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Moderate';
  if (aqi <= 150) return 'Unhealthy for Sensitive Groups';
  if (aqi <= 200) return 'Unhealthy';
  if (aqi <= 300) return 'Very Unhealthy';
  return 'Hazardous';
}

export function getAQIColorHex(aqi: number): string {
  if (aqi <= 50) return '#10b981';
  if (aqi <= 100) return '#f59e0b';
  if (aqi <= 150) return '#f97316';
  if (aqi <= 200) return '#ef4444';
  if (aqi <= 300) return '#8b5cf6';
  return '#be123c';
}

export function getAQIColor(aqi: number): string {
  if (aqi <= 50) return 'text-emerald-400';
  if (aqi <= 100) return 'text-amber-400';
  if (aqi <= 150) return 'text-orange-400';
  if (aqi <= 200) return 'text-red-400';
  if (aqi <= 300) return 'text-purple-400';
  return 'text-rose-500';
}

export function getAQIBgClass(aqi: number): string {
  if (aqi <= 50) return 'from-emerald-500/20 to-cyan-500/10 border-emerald-500/30';
  if (aqi <= 100) return 'from-amber-500/20 to-yellow-500/10 border-amber-500/30';
  if (aqi <= 150) return 'from-orange-500/20 to-amber-500/10 border-orange-500/30';
  if (aqi <= 200) return 'from-red-500/20 to-orange-500/10 border-red-500/30';
  if (aqi <= 300) return 'from-purple-500/20 to-red-500/10 border-purple-500/30';
  return 'from-rose-700/25 to-red-900/20 border-rose-500/40';
}

export function getAQIPlainExplanation(aqi: number): string {
  if (aqi <= 50) return 'Clean air — little to no health risk for daily activities.';
  if (aqi <= 100) return 'Acceptable air — unusually sensitive individuals should pace intense outdoor exertion.';
  if (aqi <= 150) return 'Sensitive groups (children, older adults, respiratory conditions) should cut back prolonged outdoor exertion.';
  if (aqi <= 200) return 'Unhealthy air — everyone should limit strenuous outdoor activity and keep indoor air filtered.';
  if (aqi <= 300) return 'Very unhealthy — avoid outdoor exertion; use HEPA filtration indoors and wear an N95 outdoors.';
  return 'Hazardous — stay indoors with air filtration and follow local public health emergency advisories.';
}
