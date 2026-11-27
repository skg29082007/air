import { describe, it, expect } from 'vitest';
import { getAQICategory, getAQIColorHex, getAQIPlainExplanation } from '../utils/aqi';
import { formatAQI, truncate } from '../utils/format';

describe('Client AQI & Formatting Utilities', () => {
  it('categorizes AQI values accurately', () => {
    expect(getAQICategory(25)).toBe('Good');
    expect(getAQICategory(80)).toBe('Moderate');
    expect(getAQICategory(180)).toBe('Unhealthy');
    expect(getAQICategory(350)).toBe('Hazardous');
  });

  it('returns plain-language explanations and hex colors', () => {
    expect(getAQIColorHex(25)).toBe('#10b981');
    expect(getAQIPlainExplanation(220)).toContain('HEPA');
  });

  it('formats AQI and truncates long strings cleanly', () => {
    expect(formatAQI(123.6)).toBe('124 AQI');
    expect(truncate('Urban air pollution alert', 10)).toBe('Urban air ...');
  });
});
