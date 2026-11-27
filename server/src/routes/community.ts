import { Router, Request, Response, NextFunction } from 'express';
import { apiLimiter } from '../middleware/rateLimiter';
import { communityReportSchema } from '../utils/validation';
import { getCommunityReports, saveCommunityReport } from '../services/supabase';

const router = Router();
router.use(apiLimiter);

router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const reports = await getCommunityReports();
    res.json({ success: true, data: reports });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = communityReportSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        error: parsed.error.errors.map((e) => e.message).join(', '),
      });
      return;
    }

    const created = await saveCommunityReport({
      category: parsed.data.category,
      location: parsed.data.location,
      description: parsed.data.description,
      imageUrl: parsed.data.imageUrl || undefined,
      userId: parsed.data.userId,
    });

    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
});

export default router;
