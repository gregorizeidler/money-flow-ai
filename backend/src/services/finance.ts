import { PrismaClient, TransactionType } from '@prisma/client';
import { getCycleRange } from './date.service.js';

export const prisma = new PrismaClient();

export async function updateUserName(userId: string, name: string) {
  return await prisma.user.update({
    where: { id: userId },
    data: { name },
  });
}

export async function getOrCreateUser(phoneNumber: string) {
  let user = await prisma.user.findUnique({
    where: { phoneNumber },
  });

  if (!user) {
    user = await prisma.user.create({
      data: {
        phoneNumber,
        xp: 0,
        level: 1,
        streak: 0,
      },
    });
    console.log('✨ Novo usuário criado:', phoneNumber);
  }

  return user;
}

export async function addTransaction(
  userId: string,
  amount: number,
  type: TransactionType,
  category: string,
  description?: string
) {
  const transaction = await prisma.transaction.create({
    data: {
      userId,
      amount,
      type,
      category,
      description,
    },
  });

  // Adicionar XP
  const xpGained = 10;
  const xpResult = await addXP(userId, xpGained);

  // Emitir evento
  const { eventBus, Events } = await import('../events/eventBus.js');
  const now = new Date();
  eventBus.emit(Events.TRANSACTION_CREATED, {
    userId,
    transactionId: transaction.id,
    month: now.getMonth() + 1,
    year: now.getFullYear()
  });

  // Enviar notificação
  const { sendNotification, NotificationType } = await import('./notification.service.js');
  await sendNotification(userId, NotificationType.TRANSACTION_CREATED, {
    amount,
    category,
    type
  });

  // Verificar se subiu de nível
  if (xpResult?.leveledUp) {
    eventBus.emit(Events.USER_LEVEL_UP, {
      userId,
      newLevel: xpResult.newLevel
    });
  }

  return { transaction, xpGained };
}

export async function getBalance(userId: string) {
  const transactions = await prisma.transaction.findMany({
    where: { userId },
  });

  const balance = transactions.reduce((acc, t) => {
    return t.type === 'INCOME' ? acc + t.amount : acc - t.amount;
  }, 0);

  return balance;
}

export async function getMonthlyExpenses(userId: string, month: number, year: number) {
  const { startDate, endDate } = getCycleRange(month, year);

  const expenses = await prisma.transaction.findMany({
    where: {
      userId,
      type: 'EXPENSE',
      date: {
        gte: startDate,
        lte: endDate,
      },
    },
  });

  const total = expenses.reduce((acc, e) => acc + e.amount, 0);

  const byCategory = expenses.reduce((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + e.amount;
    return acc;
  }, {} as Record<string, number>);

  return { total, byCategory, count: expenses.length };
}

export async function setBudget(
  userId: string,
  category: string,
  limit: number,
  month: number,
  year: number
) {
  return await prisma.budget.upsert({
    where: {
      userId_category_month_year: {
        userId,
        category,
        month,
        year,
      },
    },
    update: { limit },
    create: {
      userId,
      category,
      limit,
      month,
      year,
    },
  });
}

export async function checkBudgetAlert(userId: string, category: string) {
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();

  const budget = await prisma.budget.findUnique({
    where: {
      userId_category_month_year: {
        userId,
        category,
        month,
        year,
      },
    },
  });

  if (!budget) return null;

  const { byCategory } = await getMonthlyExpenses(userId, month, year);
  const spent = byCategory[category] || 0;
  const percentage = (spent / budget.limit) * 100;

  if (percentage >= 90) {
    return {
      alert: true,
      message: `⚠️ Você já gastou R$ ${spent.toFixed(2)} de R$ ${budget.limit.toFixed(2)} em ${category} este mês (${percentage.toFixed(0)}%)`,
      percentage,
    };
  }

  return null;
}

async function addXP(userId: string, amount: number) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return;

  const newXP = user.xp + amount;
  const newLevel = calculateLevel(newXP);

  await prisma.user.update({
    where: { id: userId },
    data: {
      xp: newXP,
      level: newLevel,
      lastActivity: new Date(),
    },
  });

  return { newXP, newLevel, leveledUp: newLevel > user.level };
}

function calculateLevel(xp: number): number {
  // Sistema de níveis progressivo:
  // Level 1: 0-99 XP (100 XP)
  // Level 2: 100-249 XP (150 XP)
  // Level 3: 250-449 XP (200 XP)
  // Level 4: 450-699 XP (250 XP)
  // A partir do level 5: aumenta 50 XP por nível
  
  if (xp < 100) return 1;
  if (xp < 250) return 2;
  if (xp < 450) return 3;
  if (xp < 700) return 4;
  
  // A partir do level 5, fórmula: level = 4 + floor((xp - 700) / (250 + (level - 5) * 50))
  // Simplificado: a cada nível, precisa de mais XP
  let level = 4;
  let requiredXP = 700;
  let currentXP = xp;
  
  while (currentXP >= requiredXP) {
    level++;
    const xpForNextLevel = 250 + (level - 5) * 50; // Aumenta progressivamente
    requiredXP += xpForNextLevel;
  }
  
  return level;
}

export async function getDashboardToken(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { dashboardToken: true }
  });

  if (user?.dashboardToken) {
    return user.dashboardToken;
  }

  const { randomUUID } = await import('crypto');
  const token = randomUUID();

  await prisma.user.update({
    where: { id: userId },
    data: { dashboardToken: token }
  });

  return token;
}
