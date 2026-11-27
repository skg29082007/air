import { Router, Request, Response, NextFunction } from 'express';
import { apiLimiter } from '../middleware/rateLimiter';
import { aiRecommendationItemSchema, preferencesSchema } from '../utils/validation';
import { getPreferences, savePreferences, saveRecommendation } from '../services/supabase';

const router = Router();
router.use(apiLimiter);

router.get('/preferences', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = typeof req.query.userId === 'string' && req.query.userId.trim()
      ? req.query.userId.trim()
      : 'guest';
    const prefs = await getPreferences(userId);
    res.json({ success: true, data: prefs });
  } catch (err) {
    next(err);
  }
});

router.post('/preferences', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = typeof req.body.userId === 'string' && req.body.userId.trim()
      ? req.body.userId.trim()
      : 'guest';
    const parsed = preferencesSchema.safeParse(req.body.preferences || req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        error: parsed.error.errors.map((e) => e.message).join(', '),
      });
      return;
    }

    const saved = await savePreferences(userId, parsed.data);
    res.json({ success: true, data: saved });
  } catch (err) {
    next(err);
  }
});

router.post('/saved-recommendations', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = typeof req.body.userId === 'string' && req.body.userId.trim()
      ? req.body.userId.trim()
      : 'guest';
    const parsed = aiRecommendationItemSchema.safeParse(req.body.recommendation);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        error: parsed.error.errors.map((e) => e.message).join(', '),
      });
      return;
    }
    const saved = await saveRecommendation(userId, {
      ...parsed.data,
      id: parsed.data.id || `rec-${Date.now()}`,
      icon: parsed.data.icon || 'sparkles',
    });
    res.status(201).json({ success: true, data: saved });
  } catch (err) {
    next(err);
  }
});

export default router;
