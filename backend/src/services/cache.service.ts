// Serviço de Cache com Redis

import Redis from 'ioredis';
import { ExternalAPIError } from '../utils/errors.js';

let redis: Redis | null = null;

// Inicializar Redis (opcional - funciona sem Redis também)
export function initCache() {
  const redisUrl = process.env.REDIS_URL;
  
  if (redisUrl) {
    try {
      redis = new Redis(redisUrl, {
        maxRetriesPerRequest: 3,
        retryStrategy: (times) => {
          const delay = Math.min(times * 50, 2000);
          return delay;
        },
        reconnectOnError: (err) => {
          const targetError = 'READONLY';
          if (err.message.includes(targetError)) {
            return true;
          }
          return false;
        }
      });

      redis.on('connect', () => {
        console.log('✅ Redis conectado');
      });

      redis.on('error', (err) => {
        console.warn('⚠️ Redis error:', err.message);
        // Não falhar se Redis não estiver disponível
        redis = null;
      });

      return redis;
    } catch (error) {
      console.warn('⚠️ Redis não disponível, usando cache em memória');
      redis = null;
    }
  } else {
    console.log('ℹ️ Redis não configurado, usando cache em memória');
  }

  return null;
}

// Cache em memória como fallback
const memoryCache = new Map<string, { data: any; expiresAt: number }>();

/**
 * Obtém dados do cache ou executa fetcher se não existir
 */
export async function getCached<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttl: number = 300 // 5 minutos padrão
): Promise<T> {
  const cacheKey = `moneyflow:${key}`;

  // Tentar Redis primeiro
  if (redis) {
    try {
      const cached = await redis.get(cacheKey);
      if (cached) {
        return JSON.parse(cached);
      }
    } catch (error) {
      console.warn('Erro ao ler do Redis, usando memória:', error);
    }
  }

  // Tentar memória
  const cached = memoryCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  // Se não encontrou, buscar dados
  const data = await fetcher();

  // Salvar no cache
  await setCached(cacheKey, data, ttl);

  return data;
}

/**
 * Define valor no cache
 */
export async function setCached(
  key: string,
  value: any,
  ttl: number = 300
): Promise<void> {
  const cacheKey = `moneyflow:${key}`;
  const serialized = JSON.stringify(value);

  // Tentar Redis primeiro
  if (redis) {
    try {
      await redis.setex(cacheKey, ttl, serialized);
      return;
    } catch (error) {
      console.warn('Erro ao escrever no Redis, usando memória:', error);
    }
  }

  // Fallback para memória
  memoryCache.set(cacheKey, {
    data: value,
    expiresAt: Date.now() + ttl * 1000
  });

  // Limpar cache antigo da memória periodicamente
  if (memoryCache.size > 1000) {
    const now = Date.now();
    for (const [k, v] of memoryCache.entries()) {
      if (v.expiresAt < now) {
        memoryCache.delete(k);
      }
    }
  }
}

/**
 * Invalida cache por padrão
 */
export async function invalidateCache(pattern: string): Promise<void> {
  const cachePattern = `moneyflow:${pattern}*`;

  if (redis) {
    try {
      const keys = await redis.keys(cachePattern);
      if (keys.length > 0) {
        await redis.del(...keys);
      }
    } catch (error) {
      console.warn('Erro ao invalidar cache Redis:', error);
    }
  }

  // Invalidar memória também
  for (const key of memoryCache.keys()) {
    if (key.startsWith(cachePattern.replace('*', ''))) {
      memoryCache.delete(key);
    }
  }
}

/**
 * Limpa todo o cache
 */
export async function clearCache(): Promise<void> {
  if (redis) {
    try {
      const keys = await redis.keys('moneyflow:*');
      if (keys.length > 0) {
        await redis.del(...keys);
      }
    } catch (error) {
      console.warn('Erro ao limpar cache Redis:', error);
    }
  }

  memoryCache.clear();
}

/**
 * Obtém estatísticas do cache
 */
export async function getCacheStats(): Promise<{
  type: 'redis' | 'memory' | 'none';
  size: number;
  keys?: number;
}> {
  if (redis) {
    try {
      const keys = await redis.keys('moneyflow:*');
      return {
        type: 'redis',
        size: keys.length,
        keys: keys.length
      };
    } catch (error) {
      return { type: 'none', size: 0 };
    }
  }

  return {
    type: 'memory',
    size: memoryCache.size
  };
}

