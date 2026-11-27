import { describe, it, expect } from 'vitest';
import { getAQICategory, getAQIColor, getHealthAdvisory } from '../utils/aqi';

describe('AQI Utility Functions', () => {
  it('maps AQI numeric thresholds to accurate EPA categories', () => {
    expect(getAQICategory(0)).toBe('Good');
    expect(getAQICategory(50)).toBe('Good');
    expect(getAQICategory(51)).toBe('Moderate');
    expect(getAQICategory(100)).toBe('Moderate');
    expect(getAQICategory(101)).toBe('Unhealthy for Sensitive Groups');
    expect(getAQICategory(150)).toBe('Unhealthy for Sensitive Groups');
    expect(getAQICategory(151)).toBe('Unhealthy');
    expect(getAQICategory(200)).toBe('Unhealthy');
    expect(getAQICategory(201)).toBe('Very Unhealthy');
    expect(getAQICategory(300)).toBe('Very Unhealthy');
    expect(getAQICategory(301)).toBe('Hazardous');
  });

  it('returns distinct color hex codes across severity levels', () => {
    expect(getAQIColor(35)).toBe('#10b981');
    expect(getAQIColor(85)).toBe('#f59e0b');
    expect(getAQIColor(135)).toBe('#f97316');
    expect(getAQIColor(175)).toBe('#ef4444');
    expect(getAQIColor(250)).toBe('#8b5cf6');
    expect(getAQIColor(400)).toBe('#7f1d1d');
  });

  it('includes public health advisory and avoids medical diagnosis language', () => {
    const advisory = getHealthAdvisory(260);
    expect(advisory).toContain('N95');
    expect(advisory.toLowerCase()).not.toContain('you have asthma');
  });
});
