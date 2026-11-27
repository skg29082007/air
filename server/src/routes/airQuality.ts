import { Router, Request, Response, NextFunction } from 'express';
import { apiLimiter } from '../middleware/rateLimiter';
import { fetchAirQuality, fetchAQIForecast } from '../services/airQualityApi';

const router = Router();
router.use(apiLimiter);

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const city = typeof req.query.city === 'string' && req.query.city.trim()
      ? req.query.city.trim()
      : 'New Delhi';
    const data = await fetchAirQuality(city);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.get('/forecast', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const city = typeof req.query.city === 'string' && req.query.city.trim()
      ? req.query.city.trim()
      : 'New Delhi';
    const result = await fetchAQIForecast(city);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

export default router;
