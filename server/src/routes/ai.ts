import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { aiLimiter } from '../middleware/rateLimiter';
import {
  chatRequestSchema,
  recommendationRequestSchema,
  routineRequestSchema,
  travelRequestSchema,
} from '../utils/validation';
import {
  chatWithAI,
  generateIndoorTips,
  generateRecommendations,
  generateRoutine,
  generateSustainableAlternatives,
  generateTravelAdvice,
} from '../services/openai';

const router = Router();
router.use(aiLimiter);

function parseBody<T>(schema: z.ZodType<T, z.ZodTypeDef, unknown>, req: Request, res: Response): T | null {
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      error: parsed.error.errors.map((e) => e.message).join(', '),
    });
    return null;
  }
  return parsed.data;
}

router.post('/chat', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = parseBody(chatRequestSchema, req, res);
    if (!data) return;
    const result = await chatWithAI(data.message, data.context);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

router.post('/recommendations', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = parseBody(recommendationRequestSchema, req, res);
    if (!data) return;
    const result = await generateRecommendations(data.preferences, data.airQuality);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

router.post('/routine', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = parseBody(routineRequestSchema, req, res);
    if (!data) return;
    const result = await generateRoutine(data.preferences, data.airQuality, data.customFocus);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

router.post('/travel', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = parseBody(travelRequestSchema, req, res);
    if (!data) return;
    const result = await generateTravelAdvice(
      data.from,
      data.to,
      data.preferences,
      data.airQuality,
      data.travelTime
    );
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

router.post('/indoor', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = parseBody(recommendationRequestSchema, req, res);
    if (!data) return;
    const result = await generateIndoorTips(data.preferences, data.airQuality);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

router.post('/sustainable', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = parseBody(recommendationRequestSchema, req, res);
    if (!data) return;
    const result = await generateSustainableAlternatives(data.preferences, data.airQuality);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

export default router;
