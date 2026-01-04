// Middleware global de tratamento de erros

import { Request, Response, NextFunction } from 'express';
import { handleError, AppError } from '../utils/errors.js';

export function errorHandler(
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
) {
  const handled = handleError(err, req);
  
  // Log estruturado
  if (handled.statusCode >= 500) {
    console.error('Server Error:', {
      message: handled.message,
      code: handled.code,
      stack: err instanceof Error ? err.stack : undefined,
      path: req.path,
      method: req.method,
    });
  }

  res.status(handled.statusCode).json({
    error: handled.message,
    code: handled.code,
    ...(process.env.NODE_ENV === 'development' && handled.details ? { details: handled.details } : {}),
  });
}

export function notFoundHandler(req: Request, res: Response, next: NextFunction) {
  res.status(404).json({
    error: 'Rota não encontrada',
    code: 'NOT_FOUND',
    path: req.path,
  });
}

