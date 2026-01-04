// Serviço de Notificações em Tempo Real

import { logContext } from '../utils/logger.js';

// Importar io dinamicamente para evitar dependência circular
let io: any;
async function getIO() {
  if (!io) {
    const { io: socketIO } = await import('../socket/io.js');
    io = socketIO;
  }
  return io;
}

export enum NotificationType {
  TRANSACTION_CREATED = 'TRANSACTION_CREATED',
  ACHIEVEMENT_UNLOCKED = 'ACHIEVEMENT_UNLOCKED',
  BUDGET_ALERT = 'BUDGET_ALERT',
  BUDGET_EXCEEDED = 'BUDGET_EXCEEDED',
  GOAL_REACHED = 'GOAL_REACHED',
  GOAL_PROGRESS = 'GOAL_PROGRESS',
  BANK_SYNC_COMPLETE = 'BANK_SYNC_COMPLETE',
  BANK_SYNC_ERROR = 'BANK_SYNC_ERROR',
  FAMILY_INVITE = 'FAMILY_INVITE',
  FAMILY_MEMBER_JOINED = 'FAMILY_MEMBER_JOINED'
}

interface Notification {
  type: NotificationType;
  title: string;
  message: string;
  data?: any;
  timestamp: Date;
  read: boolean;
}

/**
 * Enviar notificação para usuário via WebSocket
 */
export async function sendNotification(
  userId: string,
  type: NotificationType,
  data: any
): Promise<void> {
  const notification: Notification = {
    type,
    title: getNotificationTitle(type, data),
    message: getNotificationMessage(type, data),
    data,
    timestamp: new Date(),
    read: false
  };

  // Enviar via WebSocket
  const socketIO = await getIO();
  if (socketIO) {
    socketIO.to(`user:${userId}`).emit('notification', notification);
  }

  logContext.user('notification.sent', { userId, type });
}

/**
 * Obter título da notificação
 */
function getNotificationTitle(type: NotificationType, data: any): string {
  switch (type) {
    case NotificationType.TRANSACTION_CREATED:
      return '💰 Transação Registrada';
    case NotificationType.ACHIEVEMENT_UNLOCKED:
      return `🏆 ${data.achievementName} Desbloqueada!`;
    case NotificationType.BUDGET_ALERT:
      return '⚠️ Alerta de Orçamento';
    case NotificationType.BUDGET_EXCEEDED:
      return '🚨 Orçamento Excedido';
    case NotificationType.GOAL_REACHED:
      return `🎯 Meta "${data.goalName}" Atingida!`;
    case NotificationType.GOAL_PROGRESS:
      return '📈 Progresso na Meta';
    case NotificationType.BANK_SYNC_COMPLETE:
      return '✅ Sincronização Concluída';
    case NotificationType.BANK_SYNC_ERROR:
      return '❌ Erro na Sincronização';
    case NotificationType.FAMILY_INVITE:
      return '👨‍👩‍👧‍👦 Convite para Família';
    case NotificationType.FAMILY_MEMBER_JOINED:
      return '👋 Novo Membro na Família';
    default:
      return 'Notificação';
  }
}

/**
 * Obter mensagem da notificação
 */
function getNotificationMessage(type: NotificationType, data: any): string {
  switch (type) {
    case NotificationType.TRANSACTION_CREATED:
      return `Transação de R$ ${data.amount.toFixed(2)} registrada em ${data.category}`;
    case NotificationType.ACHIEVEMENT_UNLOCKED:
      return `Você ganhou ${data.xpGained} XP!`;
    case NotificationType.BUDGET_ALERT:
      return `Você já gastou ${data.percentage.toFixed(0)}% do orçamento de ${data.category}`;
    case NotificationType.BUDGET_EXCEEDED:
      return `Orçamento de ${data.category} excedido em R$ ${data.excess.toFixed(2)}`;
    case NotificationType.GOAL_REACHED:
      return `Parabéns! Você atingiu sua meta "${data.goalName}"!`;
    case NotificationType.GOAL_PROGRESS:
      return `Sua meta "${data.goalName}" está ${data.percentage.toFixed(0)}% completa`;
    case NotificationType.BANK_SYNC_COMPLETE:
      return `${data.synced} transações sincronizadas da conta ${data.accountName}`;
    case NotificationType.BANK_SYNC_ERROR:
      return `Erro ao sincronizar conta ${data.accountName}: ${data.error}`;
    case NotificationType.FAMILY_INVITE:
      return `${data.inviterName} convidou você para o grupo "${data.familyName}"`;
    case NotificationType.FAMILY_MEMBER_JOINED:
      return `${data.memberName} entrou no grupo familiar`;
    default:
      return 'Nova notificação';
  }
}

/**
 * Enviar notificação para múltiplos usuários (família)
 */
export async function sendNotificationToFamily(
  familyGroupId: string,
  type: NotificationType,
  data: any
): Promise<void> {
  const { prisma } = await import('./finance.js');
  
  const members = await prisma.user.findMany({
    where: { familyGroupId },
    select: { id: true }
  });

  await Promise.all(
    members.map(member => sendNotification(member.id, type, data))
  );
}

