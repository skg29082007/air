import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../index';

const app = createApp();

describe('AirWise AI Express API Integration', () => {
  it('GET /api/health returns healthy status and security headers', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('healthy');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBe('DENY');
  });

  it('POST /api/ai/chat returns 400 on invalid payload and 200 on valid query', async () => {
    const bad = await request(app).post('/api/ai/chat').send({ message: '' });
    expect(bad.status).toBe(400);
    expect(bad.body.success).toBe(false);

    const good = await request(app)
      .post('/api/ai/chat')
      .send({
        message: 'Is it safe to go outside today?',
        context: {
          preferences: { city: 'New Delhi', householdSize: 3 },
          airQuality: { aqi: 245, category: 'Very Unhealthy', city: 'New Delhi' },
        },
      });
    expect(good.status).toBe(200);
    expect(good.body.success).toBe(true);
    expect(good.body.data.reply.length).toBeGreaterThan(40);
  });

  it('POST /api/ai/recommendations returns structured, validated recommendations', async () => {
    const res = await request(app)
      .post('/api/ai/recommendations')
      .send({
        preferences: { city: 'Lahore', householdSize: 4, commuteType: 'car' },
        airQuality: { aqi: 260, category: 'Very Unhealthy' },
      });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.recommendations.length).toBeGreaterThanOrEqual(5);
    const first = res.body.data.recommendations[0];
    expect(first).toHaveProperty('title');
    expect(first).toHaveProperty('action');
    expect(first).toHaveProperty('reason');
    expect(first).toHaveProperty('impact');
  });

  it('POST /api/ai/travel does NOT recommend walking or cycling during severe pollution', async () => {
    const res = await request(app)
      .post('/api/ai/travel')
      .send({
        from: 'Home',
        to: 'Office',
        preferences: { city: 'New Delhi' },
        airQuality: { aqi: 250, category: 'Very Unhealthy' },
      });
    expect(res.status).toBe(200);
    const options = res.body.data.options as Array<{ mode: string; isRecommended: boolean }>;
    const walking = options.find((o) => o.mode.toLowerCase().includes('walking'));
    const cycling = options.find((o) => o.mode.toLowerCase().includes('cycling'));
    expect(walking?.isRecommended).toBe(false);
    expect(cycling?.isRecommended).toBe(false);
  });

  it('POST /api/ai/indoor clarifies that plants alone cannot purify an entire room', async () => {
    const res = await request(app)
      .post('/api/ai/indoor')
      .send({ preferences: { city: 'New Delhi' } });
    expect(res.status).toBe(200);
    const combined = JSON.stringify(res.body.data.tips).toLowerCase();
    expect(combined).toContain('houseplants alone cannot meaningfully purify');
  });

  it('GET & POST /api/community enforces validation and marks user reports unverified', async () => {
    const bad = await request(app)
      .post('/api/community')
      .send({ category: 'smog', location: 'A', description: 'hi' });
    expect(bad.status).toBe(400);

    const created = await request(app)
      .post('/api/community')
      .send({
        category: 'burning',
        location: 'West End Park',
        description: 'Dry leaves burning near gate 2.',
      });
    expect(created.status).toBe(201);
    expect(created.body.data.verified).toBe(false);

    const list = await request(app).get('/api/community');
    expect(list.status).toBe(200);
    expect(list.body.data.length).toBeGreaterThanOrEqual(4);
  });

  it('POST /api/ai/routine generates morning, afternoon, and evening schedule', async () => {
    const res = await request(app)
      .post('/api/ai/routine')
      .send({
        preferences: { city: 'New Delhi', householdSize: 4, commuteType: 'public-transport' },
        airQuality: { aqi: 215, category: 'Very Unhealthy' },
        customFocus: 'School drop-off and indoor workout',
      });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.routine.morning.length).toBeGreaterThanOrEqual(2);
    expect(res.body.data.routine.afternoon.length).toBeGreaterThanOrEqual(2);
    expect(res.body.data.routine.evening.length).toBeGreaterThanOrEqual(2);
    expect(res.body.data.routine.basedOnAqi).toBe(215);
  });

  it('POST /api/ai/sustainable returns alternatives with reasoning', async () => {
    const res = await request(app)
      .post('/api/ai/sustainable')
      .send({ preferences: { city: 'Lahore' } });
    expect(res.status).toBe(200);
    expect(res.body.data.alternatives.length).toBeGreaterThanOrEqual(6);
    expect(res.body.data.alternatives[0]).toHaveProperty('reason');
    expect(res.body.data.alternatives[0]).toHaveProperty('emissionReduction');
  });

  it('POST & GET /api/user/preferences validates userId and persists session preferences', async () => {
    const badId = await request(app).get('/api/user/preferences?userId=bad$id!');
    expect(badId.status).toBe(400);

    const save = await request(app)
      .post('/api/user/preferences')
      .send({
        userId: 'test_user_1',
        preferences: {
          city: 'Tokyo',
          householdSize: 2,
          commuteType: 'public-transport',
          lifestyle: 'active',
        },
      });
    expect(save.status).toBe(200);
    expect(save.body.data.city).toBe('Tokyo');

    const loaded = await request(app).get('/api/user/preferences?userId=test_user_1');
    expect(loaded.status).toBe(200);
    expect(loaded.body.data.city).toBe('Tokyo');
  });

  it('POST /api/user/saved-recommendations validates recommendation schema', async () => {
    const invalid = await request(app)
      .post('/api/user/saved-recommendations')
      .send({ userId: 'test_user_1', recommendation: { title: 'Incomplete' } });
    expect(invalid.status).toBe(400);

    const valid = await request(app)
      .post('/api/user/saved-recommendations')
      .send({
        userId: 'test_user_1',
        recommendation: {
          title: 'Use Metro',
          category: 'transport',
          priority: 'high',
          action: 'Ride metro instead of driving',
          reason: 'Cuts per-passenger emissions',
          impact: 'Lower tailpipe exhaust',
          timeOfDay: 'Morning',
        },
      });
    expect(valid.status).toBe(201);
    expect(valid.body.data.title).toBe('Use Metro');
  });
});
