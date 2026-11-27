import { AirQualityData, Recommendation } from '../types';

/**
 * Generates and downloads a plain-text daily environmental report for offline reference.
 */
export function downloadDailyReport(
  data: AirQualityData,
  recommendations: Recommendation[]
): void {
  const lines = [
    'AIRWISE AI — DAILY ENVIRONMENTAL QUALITY REPORT',
    '================================================',
    `Location: ${data.city}`,
    `Timestamp: ${data.timestamp}`,
    `Data Type: ${
      data.isSimulated
        ? 'Sample Demonstration Data (Live API Unavailable)'
        : 'Environmental Monitoring Measurement'
    }`,
    `Source: ${data.source}`,
    '',
    'SUMMARY',
    `US AQI: ${data.aqi} (${data.category})`,
    `Dominant Pollutant: ${data.dominantPollutant.toUpperCase()}`,
    `Health Advisory: ${data.healthAdvisory}`,
    '',
    'POLLUTANTS',
    `- PM2.5: ${data.pollutants.pm25} µg/m³`,
    `- PM10: ${data.pollutants.pm10} µg/m³`,
    `- O3: ${data.pollutants.o3} µg/m³`,
    `- NO2: ${data.pollutants.no2} µg/m³`,
    `- SO2: ${data.pollutants.so2} µg/m³`,
    `- CO: ${data.pollutants.co} mg/m³`,
    '',
    'WEATHER',
    `- Temperature: ${data.weather.temperature}°C`,
    `- Humidity: ${data.weather.humidity}%`,
    `- Wind: ${data.weather.windSpeed} km/h (${data.weather.windDirection})`,
    '',
    'AI-GENERATED RECOMMENDATIONS (Informational Only)',
    ...recommendations.map(
      (r, i) =>
        `${i + 1}. [${r.priority.toUpperCase()} | ${r.timeOfDay}] ${r.title}\n   Action: ${r.action}\n   Reason: ${r.reason}`
    ),
  ];

  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `airwise-report-${data.city.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`;
  anchor.click();
  URL.revokeObjectURL(url);
}
