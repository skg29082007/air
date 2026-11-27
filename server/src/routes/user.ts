import { Router, Request, Response, NextFunction } from 'express';
import { apiLimiter } from '../middleware/rateLimiter';
import { aiRecommendationItemSchema, preferencesSchema, userIdSchema } from '../utils/validation';
import { getPreferences, savePreferences, saveRecommendation } from '../services/supabase';

const router = Router();
router.use(apiLimiter);

router.get('/preferences', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userIdParsed = userIdSchema.safeParse(req.query.userId ?? 'guest');
    if (!userIdParsed.success) {
      res.status(400).json({ success: false, error: 'Invalid userId format' });
      return;
    }
    const prefs = await getPreferences(userIdParsed.data);
    res.json({ success: true, data: prefs });
  } catch (err) {
    next(err);
  }
});

router.post('/preferences', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userIdParsed = userIdSchema.safeParse(req.body.userId ?? 'guest');
    if (!userIdParsed.success) {
      res.status(400).json({ success: false, error: 'Invalid userId format' });
      return;
    }
    const parsed = preferencesSchema.safeParse(req.body.preferences || req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        error: parsed.error.errors.map((e) => e.message).join(', '),
      });
      return;
    }

    const saved = await savePreferences(userIdParsed.data, parsed.data);
    res.json({ success: true, data: saved });
  } catch (err) {
    next(err);
  }
});

router.post('/saved-recommendations', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userIdParsed = userIdSchema.safeParse(req.body.userId ?? 'guest');
    if (!userIdParsed.success) {
      res.status(400).json({ success: false, error: 'Invalid userId format' });
      return;
    }
    const parsed = aiRecommendationItemSchema.safeParse(req.body.recommendation);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        error: parsed.error.errors.map((e) => e.message).join(', '),
      });
      return;
    }
    const saved = await saveRecommendation(userIdParsed.data, {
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
