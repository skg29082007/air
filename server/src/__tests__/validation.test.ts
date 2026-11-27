import { describe, it, expect } from 'vitest';
import {
  chatRequestSchema,
  communityReportSchema,
  travelRequestSchema,
  preferencesSchema,
} from '../utils/validation';

describe('Security & Input Validation Schemas', () => {
  it('rejects empty or oversized chat messages', () => {
    expect(chatRequestSchema.safeParse({ message: '   ' }).success).toBe(false);
    expect(chatRequestSchema.safeParse({ message: 'a'.repeat(2001) }).success).toBe(false);
    expect(chatRequestSchema.safeParse({ message: 'Is it safe outside?' }).success).toBe(true);
  });

  it('blocks unsafe javascript: URLs in community report imageUrl', () => {
    const xssAttempt = communityReportSchema.safeParse({
      category: 'smog',
      location: 'Sector 14',
      description: 'Heavy smoke visible from road',
      imageUrl: 'javascript:alert(1)',
    });
    expect(xssAttempt.success).toBe(false);

    const validHttps = communityReportSchema.safeParse({
      category: 'smog',
      location: 'Sector 14',
      description: 'Heavy smoke visible from road',
      imageUrl: 'https://example.com/smog.jpg',
    });
    expect(validHttps.success).toBe(true);
  });

  it('validates travel requests require from and to locations', () => {
    expect(travelRequestSchema.safeParse({ from: '', to: 'Office' }).success).toBe(false);
    expect(travelRequestSchema.safeParse({ from: 'Home', to: 'Office' }).success).toBe(true);
  });

  it('clamps household size within valid bounds', () => {
    expect(preferencesSchema.safeParse({ city: 'Delhi', householdSize: 0 }).success).toBe(false);
    expect(preferencesSchema.safeParse({ city: 'Delhi', householdSize: 4 }).success).toBe(true);
  });
});
