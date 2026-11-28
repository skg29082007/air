import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const createMock = vi.fn();

vi.mock('openai', () => {
  return {
    default: vi.fn().mockImplementation(() => ({
      chat: {
        completions: {
          create: createMock,
        },
      },
    })),
  };
});

import {
  chatWithAI,
  generateRecommendations,
  generateRoutine,
  generateTravelAdvice,
} from '../services/openai';

describe('OpenAI Service & Graceful Fallbacks', () => {
  const originalKey = process.env.OPENAI_API_KEY;

  beforeEach(() => {
    createMock.mockReset();
  });

  afterEach(() => {
    if (originalKey === undefined) {
      delete process.env.OPENAI_API_KEY;
    } else {
      process.env.OPENAI_API_KEY = originalKey;
    }
  });

  it('uses contextual offline fallback when OPENAI_API_KEY is missing', async () => {
    delete process.env.OPENAI_API_KEY;
    const chat = await chatWithAI('How can I improve indoor air quality?', {
      preferences: { city: 'Lahore' },
      airQuality: { aqi: 240, category: 'Very Unhealthy', city: 'Lahore' },
    });
    expect(chat.usedFallback).toBe(true);
    expect(chat.reply).toContain('HEPA');
    expect(chat.reply).toContain('Houseplants alone cannot meaningfully purify');
  });

  it('parses and validates structured OpenAI recommendations when key is set', async () => {
    process.env.OPENAI_API_KEY = 'sk-test-12345';
    createMock.mockResolvedValue({
      choices: [
        {
          message: {
            content: JSON.stringify({
              recommendations: [
                {
                  title: 'Use Electric Metro',
                  category: 'transport',
                  priority: 'high',
                  action: 'Take the metro instead of driving alone.',
                  reason: 'Cuts tailpipe NO2 and avoids roadside cycling inhalation.',
                  impact: 'Lower per-person emissions and exposure',
                  timeOfDay: 'Morning',
                  icon: 'train',
                },
              ],
            }),
          },
        },
      ],
    });

    const res = await generateRecommendations({ city: 'New Delhi' }, { aqi: 220, category: 'Very Unhealthy' });
    expect(res.usedFallback).toBe(false);
    expect(res.recommendations[0].title).toBe('Use Electric Metro');
  });

  it('falls back cleanly when OpenAI returns malformed JSON for routine or travel', async () => {
    process.env.OPENAI_API_KEY = 'sk-test-12345';
    createMock.mockResolvedValue({
      choices: [{ message: { content: 'not-valid-json' } }],
    });

    const routineRes = await generateRoutine({ city: 'New Delhi' }, { aqi: 210, category: 'Very Unhealthy' });
    expect(routineRes.usedFallback).toBe(true);
    expect(routineRes.routine.morning.length).toBeGreaterThan(0);

    const travelRes = await generateTravelAdvice('Home', 'Office', { city: 'New Delhi' }, { aqi: 210, category: 'Very Unhealthy' });
    expect(travelRes.usedFallback).toBe(true);
    expect(travelRes.options.length).toBe(5);
  });
});
