import { AQICategory } from '../types';

export function getAQICategory(aqi: number): AQICategory {
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Moderate';
  if (aqi <= 150) return 'Unhealthy for Sensitive Groups';
  if (aqi <= 200) return 'Unhealthy';
  if (aqi <= 300) return 'Very Unhealthy';
  return 'Hazardous';
}

export function getAQIColor(aqi: number): string {
  if (aqi <= 50) return '#10b981';
  if (aqi <= 100) return '#f59e0b';
  if (aqi <= 150) return '#f97316';
  if (aqi <= 200) return '#ef4444';
  if (aqi <= 300) return '#8b5cf6';
  return '#7f1d1d';
}

export function getHealthAdvisory(aqi: number): string {
  if (aqi <= 50) {
    return 'Air quality is satisfactory, and air pollution poses little or no risk. Enjoy normal outdoor activities.';
  }
  if (aqi <= 100) {
    return 'Air quality is acceptable; however, some pollutants may pose a moderate health concern for unusually sensitive individuals. Follow local advisories if you experience respiratory discomfort.';
  }
  if (aqi <= 150) {
    return 'Members of sensitive groups (children, older adults, and people with respiratory or heart sensitivities) may experience health effects. Reduce prolonged or heavy outdoor exertion. Seek medical advice if persistent symptoms occur.';
  }
  if (aqi <= 200) {
    return 'Everyone may begin to experience health effects; sensitive groups may experience more serious effects. Avoid prolonged outdoor exertion, keep windows closed during peak smog, and follow local public health advisories.';
  }
  if (aqi <= 300) {
    return 'Health alert: everyone may experience more serious health effects. Avoid all outdoor physical exertion, run HEPA air filtration indoors if available, and wear a well-fitted N95/KN95 respirator if outdoor travel is unavoidable.';
  }
  return 'Health warning of emergency conditions: the entire population is more likely to be affected. Remain indoors with clean air filtration, avoid outdoor exposure, follow local public health directives, and seek medical attention immediately for severe or persistent symptoms.';
}
