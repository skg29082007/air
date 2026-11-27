import { Router, Request, Response, NextFunction } from 'express';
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

router.post('/chat', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = chatRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        error: parsed.error.errors.map((e) => e.message).join(', '),
      });
      return;
    }

    const result = await chatWithAI(parsed.data.message, parsed.data.context as any);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

router.post('/recommendations', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = recommendationRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        error: parsed.error.errors.map((e) => e.message).join(', '),
      });
      return;
    }

    const result = await generateRecommendations(
      parsed.data.preferences as any,
      parsed.data.airQuality as any
    );
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

router.post('/routine', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = routineRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        error: parsed.error.errors.map((e) => e.message).join(', '),
      });
      return;
    }

    const result = await generateRoutine(
      parsed.data.preferences as any,
      parsed.data.airQuality as any,
      parsed.data.customFocus
    );
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

router.post('/travel', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = travelRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        error: parsed.error.errors.map((e) => e.message).join(', '),
      });
      return;
    }

    const result = await generateTravelAdvice(
      parsed.data.from,
      parsed.data.to,
      parsed.data.preferences as any,
      parsed.data.airQuality as any,
      parsed.data.travelTime
    );
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

router.post('/indoor', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = recommendationRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        error: parsed.error.errors.map((e) => e.message).join(', '),
      });
      return;
    }

    const result = await generateIndoorTips(
      parsed.data.preferences as any,
      parsed.data.airQuality as any
    );
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

router.post('/sustainable', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = recommendationRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        error: parsed.error.errors.map((e) => e.message).join(', '),
      });
      return;
    }

    const result = await generateSustainableAlternatives(
      parsed.data.preferences as any,
      parsed.data.airQuality as any
    );
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

export default router;
