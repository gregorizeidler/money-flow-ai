// Event Bus para Arquitetura Event-Driven

import { EventEmitter } from 'events';
import { logContext } from '../utils/logger.js';
import { sendNotification, NotificationType } from '../services/notification.service.js';
import { invalidateCache } from '../services/cache.service.js';

export const eventBus = new EventEmitter();

// Eventos disponíveis
export enum Events {
  TRANSACTION_CREATED = 'transaction.created',
  TRANSACTION_UPDATED = 'transaction.updated',
  TRANSACTION_DELETED = 'transaction.deleted',
  ACHIEVEMENT_UNLOCKED = 'achievement.unlocked',
  BUDGET_ALERT = 'budget.alert',
  BUDGET_EXCEEDED = 'budget.exceeded',
  GOAL_REACHED = 'goal.reached',
  GOAL_PROGRESS = 'goal.progress',
  BANK_SYNC_COMPLETE = 'bank.sync.complete',
  BANK_SYNC_ERROR = 'bank.sync.error',
  FAMILY_MEMBER_JOINED = 'family.member.joined',
  FAMILY_INVITE_SENT = 'family.invite.sent',
  USER_LEVEL_UP = 'user.level.up',
  USER_STREAK_UPDATED = 'user.streak.updated'
}

// Listener: Invalidar cache quando transação é criada
eventBus.on(Events.TRANSACTION_CREATED, async (data: { userId: string; month: number; year: number }) => {
  await invalidateCache(`stats:${data.userId}:*`);
  await invalidateCache(`trends:*:${data.userId}:*`);
  logContext.transaction('cache.invalidated', { userId: data.userId });
});

// Listener: Enviar notificação quando conquista é desbloqueada
eventBus.on(Events.ACHIEVEMENT_UNLOCKED, async (data: { userId: string; achievementName: string; xpGained: number }) => {
  await sendNotification(data.userId, NotificationType.ACHIEVEMENT_UNLOCKED, {
    achievementName: data.achievementName,
    xpGained: data.xpGained
  });
});

// Listener: Enviar notificação quando orçamento está próximo do limite
eventBus.on(Events.BUDGET_ALERT, async (data: { userId: string; category: string; percentage: number }) => {
  await sendNotification(data.userId, NotificationType.BUDGET_ALERT, {
    category: data.category,
    percentage: data.percentage
  });
});

// Listener: Enviar notificação quando orçamento é excedido
eventBus.on(Events.BUDGET_EXCEEDED, async (data: { userId: string; category: string; excess: number }) => {
  await sendNotification(data.userId, NotificationType.BUDGET_EXCEEDED, {
    category: data.category,
    excess: data.excess
  });
});

// Listener: Enviar notificação quando meta é atingida
eventBus.on(Events.GOAL_REACHED, async (data: { userId: string; goalName: string }) => {
  await sendNotification(data.userId, NotificationType.GOAL_REACHED, {
    goalName: data.goalName
  });
});

// Listener: Enviar notificação quando usuário sobe de nível
eventBus.on(Events.USER_LEVEL_UP, async (data: { userId: string; newLevel: number }) => {
  await sendNotification(data.userId, NotificationType.ACHIEVEMENT_UNLOCKED, {
    achievementName: `Nível ${data.newLevel}`,
    xpGained: 0
  });
});

// Listener: Notificar família quando membro entra
eventBus.on(Events.FAMILY_MEMBER_JOINED, async (data: { familyGroupId: string; memberName: string }) => {
  const { sendNotificationToFamily } = await import('../services/notification.service.js');
  await sendNotificationToFamily(data.familyGroupId, NotificationType.FAMILY_MEMBER_JOINED, {
    memberName: data.memberName
  });
});

// Listener: Log de eventos importantes
eventBus.on('*', (event: string, data: any) => {
  logContext.user('event.emitted', { event, data });
});

