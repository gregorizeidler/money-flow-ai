// Structured Logging com Pino

import pino from 'pino';

const isDevelopment = process.env.NODE_ENV === 'development';

export const logger = pino({
  level: process.env.LOG_LEVEL || (isDevelopment ? 'debug' : 'info'),
  transport: isDevelopment
    ? {
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'SYS:standard',
          ignore: 'pid,hostname',
          singleLine: false
        }
      }
    : undefined,
  formatters: {
    level: (label) => {
      return { level: label.toUpperCase() };
    }
  },
  timestamp: pino.stdTimeFunctions.isoTime,
  base: {
    service: 'moneyflow-backend',
    version: process.env.npm_package_version || '1.0.0'
  }
});

// Helpers para logging contextualizado
export const logContext = {
  transaction: (action: string, data: any) => {
    logger.info({ action: `transaction.${action}`, ...data }, `Transaction ${action}`);
  },
  
  user: (action: string, data: any) => {
    logger.info({ action: `user.${action}`, ...data }, `User ${action}`);
  },
  
  ai: (action: string, data: any) => {
    logger.info({ action: `ai.${action}`, ...data }, `AI ${action}`);
  },
  
  bank: (action: string, data: any) => {
    logger.info({ action: `bank.${action}`, ...data }, `Bank ${action}`);
  },
  
  error: (error: Error, context?: any) => {
    logger.error({
      err: {
        message: error.message,
        stack: error.stack,
        name: error.name
      },
      ...context
    }, 'Error occurred');
  },
  
  performance: (operation: string, duration: number, data?: any) => {
    logger.info({
      action: 'performance',
      operation,
      duration,
      ...data
    }, `Performance: ${operation} took ${duration}ms`);
  }
};

// Middleware para logging de requisições
import { Request, Response, NextFunction } from 'express';

export function requestLogger(req: Request, res: Response, next: NextFunction) {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    
    logger.info({
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      duration,
      userId: (req as any).user?.id,
      ip: req.ip
    }, `${req.method} ${req.url} ${res.statusCode}`);
  });
  
  next();
}

