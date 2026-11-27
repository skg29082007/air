import { Request, Response, NextFunction } from 'express';

export interface AppError extends Error {
  statusCode?: number;
}

/**
 * Global Express error middleware that hides internal details on 500s in production.
 */
export function errorHandler(
  err: AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  const statusCode = err.statusCode || 500;
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    console.error('[AirWise Error]', err.stack || err.message);
  } else {
    console.error('[AirWise Error]', statusCode, err.message);
  }

  const safeMessage =
    isProd && statusCode >= 500
      ? 'Internal server error'
      : err.message || 'Internal server error';

  res.status(statusCode).json({
    success: false,
    error: safeMessage,
  });
}
