import { AsyncLocalStorage } from 'node:async_hooks';

export interface UserContext {
  userId: string;
}

export const userContext = new AsyncLocalStorage<UserContext>();

/**
 * Helper para obter o userId do contexto atual de forma segura
 */
export function getCurrentUserId(): string | undefined {
  return userContext.getStore()?.userId;
}

