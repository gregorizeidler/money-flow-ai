import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface Badge {
  name: string;
  description: string;
  icon: string;
  xpReward: number;
}

const ACHIEVEMENTS: Badge[] = [
  {
    name: 'Primeiro Passo',
    description: 'Registrou seu primeiro gasto!',
    icon: '🎯',
    xpReward: 50,
  },
  {
    name: 'Semana Completa',
    description: 'Registrou gastos por 7 dias seguidos',
    icon: '🔥',
    xpReward: 100,
  },
  {
    name: 'Mestre do Controle',
    description: 'Ficou dentro do orçamento por 30 dias',
    icon: '👑',
    xpReward: 200,
  },
  {
    name: 'Poupador',
    description: 'Teve mais receitas que despesas no mês',
    icon: '💰',
    xpReward: 150,
  },
];

export async function checkAchievements(userId: string): Promise<string[]> {
  const messages: string[] = [];

  // Verificar conquistas
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      transactions: {
        orderBy: { createdAt: 'desc' }
      },
      achievements: { include: { achievement: true } },
    },
  });

  if (!user) return messages;

  // Primeiro Passo
  if (user.transactions.length === 1) {
    const unlocked = await unlockAchievement(userId, 'Primeiro Passo');
    if (unlocked) messages.push('🎉 Conquista desbloqueada: Primeiro Passo! (+50 XP)');
  }

  // Semana Completa (streak)
  if (user.streak >= 7) {
    const unlocked = await unlockAchievement(userId, 'Semana Completa');
    if (unlocked) messages.push('🎉 Conquista desbloqueada: Semana Completa! (+100 XP)');
  }

  // Mestre do Controle - Ficou dentro do orçamento por 30 dias consecutivos
  // Verificar se tem planos ativos e se ficou dentro do limite nos últimos 30 dias
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  thirtyDaysAgo.setHours(0, 0, 0, 0);
  
  // Buscar planos ativos do usuário ou da família
  const userWithFamily = await prisma.user.findUnique({
    where: { id: userId },
    include: { familyGroup: true }
  });

  let budgetPlans: any[] = [];
  if (userWithFamily?.familyGroupId) {
    budgetPlans = await prisma.budgetPlan.findMany({
      where: {
        familyGroupId: userWithFamily.familyGroupId,
        status: 'ACTIVE',
        type: 'FIXED'
      }
    });
  } else {
    budgetPlans = await prisma.budgetPlan.findMany({
      where: {
        userId: userId,
        status: 'ACTIVE',
        type: 'FIXED'
      }
    });
  }

  // Só verificar se tiver planos ativos
  if (budgetPlans.length > 0) {
    // Verificar cada dia dos últimos 30 dias
    let daysWithinBudget = 0;
    const { getCycleRange } = await import('./date.service.js');
    
    for (let i = 0; i < 30; i++) {
      const checkDate = new Date(thirtyDaysAgo);
      checkDate.setDate(checkDate.getDate() + i);
      
      const month = checkDate.getMonth() + 1;
      const year = checkDate.getFullYear();
      const { getMonthlyExpenses } = await import('./finance.js');
      const expenses = await getMonthlyExpenses(userId, month, year);
      
      // Verificar se no dia específico estava dentro do orçamento
      // Para simplificar, verificamos se o gasto acumulado até aquele dia estava dentro do limite proporcional
      const dayOfMonth = checkDate.getDate();
      const daysInMonth = new Date(year, month, 0).getDate();
      const proportionalLimit = dayOfMonth / daysInMonth;
      
      const allWithinBudget = budgetPlans.every(plan => {
        const spent = expenses.byCategory[plan.category] || 0;
        const limitForDay = plan.amount * proportionalLimit;
        return spent <= limitForDay;
      });

      if (allWithinBudget) {
        daysWithinBudget++;
      }
    }

    // Se ficou dentro do orçamento em pelo menos 28 dos 30 dias (93%)
    if (daysWithinBudget >= 28) {
      const unlocked = await unlockAchievement(userId, 'Mestre do Controle');
      if (unlocked) messages.push('🎉 Conquista desbloqueada: Mestre do Controle! (+200 XP)');
    }
  }

  // Poupador - Teve mais receitas que despesas no mês
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();
  const { getCycleRange } = await import('./date.service.js');
  const { startDate, endDate } = getCycleRange(month, year);
  
  const monthlyTransactions = user.transactions.filter(t => {
    const txDate = new Date(t.date || t.createdAt);
    return txDate >= startDate && txDate <= endDate;
  });

  const monthlyIncome = monthlyTransactions
    .filter(t => t.type === 'INCOME')
    .reduce((sum, t) => sum + t.amount, 0);
  
  const monthlyExpense = monthlyTransactions
    .filter(t => t.type === 'EXPENSE')
    .reduce((sum, t) => sum + t.amount, 0);

  if (monthlyIncome > monthlyExpense && monthlyIncome > 0) {
    const unlocked = await unlockAchievement(userId, 'Poupador');
    if (unlocked) messages.push('🎉 Conquista desbloqueada: Poupador! (+150 XP)');
  }

  return messages;
}

async function unlockAchievement(userId: string, achievementName: string): Promise<boolean> {
  // Verificar se já tem
  const existing = await prisma.userAchievement.findFirst({
    where: {
      userId,
      achievement: { name: achievementName }
    }
  });

  if (existing) return false; // Já desbloqueada

  // Buscar ou criar achievement
  let achievement = await prisma.achievement.findUnique({
    where: { name: achievementName },
  });

  if (!achievement) {
    const badge = ACHIEVEMENTS.find((a) => a.name === achievementName);
    if (!badge) return false;

    achievement = await prisma.achievement.create({
      data: {
        name: badge.name,
        description: badge.description,
        icon: badge.icon,
        xpReward: badge.xpReward,
      },
    });
  }

  // Verificar se já foi desbloqueada (verificação dupla para garantir)
  const existingCheck = await prisma.userAchievement.findUnique({
    where: {
      userId_achievementId: {
        userId,
        achievementId: achievement.id,
      },
    },
  });

  if (existingCheck) return false;

  // Desbloquear
  await prisma.userAchievement.create({
    data: {
      userId,
      achievementId: achievement.id,
    },
  });

  // Adicionar XP usando função addXP
  const { addXP } = await import('./finance.js');
  if (achievement.xpReward > 0) {
    await addXP(userId, achievement.xpReward);
  }

  // Emitir evento
  const { eventBus, Events } = await import('../events/eventBus.js');
  eventBus.emit(Events.ACHIEVEMENT_UNLOCKED, {
    userId,
    achievementName,
    xpGained: achievement.xpReward
  });

  return true;
}

export async function updateStreak(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return;

  const now = new Date();
  const lastActivity = user.lastActivity;

  if (!lastActivity) {
    // Primeira atividade
    await prisma.user.update({
      where: { id: userId },
      data: { streak: 1, lastActivity: now },
    });
    return;
  }

  const diffHours = (now.getTime() - lastActivity.getTime()) / (1000 * 60 * 60);

  if (diffHours < 24) {
    // Mesma streak
    return;
  } else if (diffHours < 48) {
    // Streak continua
    await prisma.user.update({
      where: { id: userId },
      data: {
        streak: { increment: 1 },
        lastActivity: now,
      },
    });
  } else {
    // Streak quebrada
    await prisma.user.update({
      where: { id: userId },
      data: {
        streak: 1,
        lastActivity: now,
      },
    });
  }
}

export async function getUserStats(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      achievements: {
        include: { achievement: true },
      },
    },
  });

  if (!user) return null;

  return {
    level: user.level,
    xp: user.xp,
    streak: user.streak,
    achievements: user.achievements.length,
    badges: user.achievements.map((ua) => ({
      name: ua.achievement.name,
      icon: ua.achievement.icon,
    })),
  };
}
