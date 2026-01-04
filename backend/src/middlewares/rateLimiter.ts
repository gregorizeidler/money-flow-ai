// Rate Limiting Inteligente

import { Request, Response, NextFunction } from 'express';
import { getCached, setCached } from '../services/cache.service.js';
import { handleError } from '../utils/errors.js';

interface RateLimitConfig {
  windowMs: number;
  max: number | ((req: Request) => Promise<number> | number);
  message?: string;
  skipSuccessfulRequests?: boolean;
  skipFailedRequests?: boolean;
}

/**
 * Rate limiter customizado que usa cache
 */
export function createRateLimiter(config: RateLimitConfig) {
  const {
    windowMs = 15 * 60 * 1000, // 15 minutos padrão
    max = 100,
    message = 'Muitas requisições. Tente novamente mais tarde.',
    skipSuccessfulRequests = false,
    skipFailedRequests = false
  } = config;

  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = (req as any).user;
      const identifier = user?.id || req.ip || 'anonymous';
      const key = `ratelimit:${identifier}:${req.path}`;

      // Calcular limite máximo
      const maxLimit = typeof max === 'function' ? await max(req) : max;

      // Obter contador atual
      const count = await getCached(
        key,
        async () => 0,
        Math.ceil(windowMs / 1000)
      );

      // Verificar limite
      if (count >= maxLimit) {
        res.status(429).json({
          error: message,
          retryAfter: Math.ceil(windowMs / 1000),
          limit: maxLimit,
          remaining: 0
        });
        return;
      }

      // Incrementar contador
      await setCached(key, count + 1, Math.ceil(windowMs / 1000));

      // Adicionar headers
      res.setHeader('X-RateLimit-Limit', maxLimit.toString());
      res.setHeader('X-RateLimit-Remaining', Math.max(0, maxLimit - count - 1).toString());
      res.setHeader('X-RateLimit-Reset', new Date(Date.now() + windowMs).toISOString());

      // Interceptar resposta para não contar se skip
      if (skipSuccessfulRequests || skipFailedRequests) {
        const originalSend = res.send;
        res.send = function (body) {
          const statusCode = res.statusCode;
          const shouldSkip = 
            (skipSuccessfulRequests && statusCode < 400) ||
            (skipFailedRequests && statusCode >= 400);

          if (!shouldSkip) {
            // Decrementar se necessário
            getCached(key, async () => 0, Math.ceil(windowMs / 1000))
              .then(current => setCached(key, Math.max(0, current - 1), Math.ceil(windowMs / 1000)))
              .catch(() => {});
          }

          return originalSend.call(this, body);
        };
      }

      next();
    } catch (error) {
      // Em caso de erro no rate limiting, permitir requisição
      console.error('Erro no rate limiter:', error);
      next();
    }
  };
}

/**
 * Rate limiter padrão para API
 */
export const apiLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: async (req: Request): Promise<number> => {
    const user = (req as any).user;
    if (!user) return 100; // Anônimo
    
    // Limites por plano
    switch (user.plan) {
      case 'FAMILY':
        return 2000;
      case 'PREMIUM':
        return 1000;
      default:
        return 100; // FREE
    }
  },
  message: 'Muitas requisições. Faça upgrade para Premium para limites maiores.'
});

/**
 * Rate limiter para endpoints pesados (IA, análises)
 */
export const heavyLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000, // 1 hora
  max: async (req: Request): Promise<number> => {
    const user = (req as any).user;
    if (!user) return 10;
    
    switch (user.plan) {
      case 'FAMILY':
        return 500;
      case 'PREMIUM':
        return 200;
      default:
        return 10; // FREE
    }
  },
  message: 'Limite de análises pesadas atingido. Faça upgrade para Premium.'
});

/**
 * Rate limiter para chat/bot
 */
export const chatLimiter = createRateLimiter({
  windowMs: 60 * 1000, // 1 minuto
  max: 30, // 30 mensagens por minuto
  message: 'Muitas mensagens. Aguarde um momento.'
});

