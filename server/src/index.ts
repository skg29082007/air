import path from 'path';
import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import airQualityRoutes from './routes/airQuality';
import aiRoutes from './routes/ai';
import communityRoutes from './routes/community';
import userRoutes from './routes/user';
import { errorHandler } from './middleware/errorHandler';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.disable('x-powered-by');
app.use(
  helmet({
    crossOriginResourcePolicy: false,
    xFrameOptions: { action: 'deny' },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  })
);
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN
      ? process.env.CLIENT_ORIGIN.split(',').map((o) => o.trim())
      : ['http://localhost:5173', 'http://127.0.0.1:5173'],
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type'],
    credentials: true,
  })
);
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    data: {
      status: 'healthy',
      service: 'AirWise AI Backend',
      timestamp: new Date().toISOString(),
      features: {
        openaiConfigured: Boolean(process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your_openai_api_key_here'),
        waqiConfigured: Boolean(process.env.WAQI_API_TOKEN && process.env.WAQI_API_TOKEN !== 'your_waqi_token_here'),
        supabaseConfigured: Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_URL !== 'your_supabase_url_here'),
      },
    },
  });
});

app.use('/api/air-quality', airQualityRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/community', communityRoutes);
app.use('/api/user', userRoutes);

app.use(errorHandler);

export function createApp() {
  return app;
}

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`🌍 AirWise AI server running on http://localhost:${PORT}`);
  });
}

export default app;
