// Serviço de Análises Avançadas

import { prisma } from './finance.js';
import { getCached } from './cache.service.js';
import { getCycleRange } from './date.service.js';
import { logContext } from '../utils/logger.js';

/**
 * Análise de tendências temporais
 */
export async function getMonthlyTrends(userId: string, months: number = 12) {
  const cacheKey = `trends:monthly:${userId}:${months}`;
  
  return await getCached(
    cacheKey,
    async () => {
      const now = new Date();
      const trends = [];

      for (let i = months - 1; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const month = date.getMonth() + 1;
        const year = date.getFullYear();
        const { startDate, endDate } = getCycleRange(month, year);

        const transactions = await prisma.transaction.findMany({
          where: {
            userId,
            createdAt: { gte: startDate, lte: endDate }
          },
          select: { type: true, amount: true }
        });

        let income = 0;
        let expense = 0;

        transactions.forEach(t => {
          if (t.type === 'INCOME') income += t.amount;
          else expense += t.amount;
        });

        trends.push({
          month,
          year,
          income,
          expense,
          balance: income - expense,
          transactionCount: transactions.length
        });
      }

      return trends;
    },
    600 // 10 minutos
  );
}

/**
 * Comparar com mês anterior
 */
export async function compareWithLastMonth(userId: string) {
  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();
  
  const lastMonth = currentMonth === 1 ? 12 : currentMonth - 1;
  const lastYear = currentMonth === 1 ? currentYear - 1 : currentYear;

  const [current, previous] = await Promise.all([
    getMonthlyData(userId, currentMonth, currentYear),
    getMonthlyData(userId, lastMonth, lastYear)
  ]);

  return {
    current,
    previous,
    change: {
      income: current.income - previous.income,
      expense: current.expense - previous.expense,
      balance: current.balance - previous.balance,
      percentage: {
        income: previous.income > 0 ? ((current.income - previous.income) / previous.income * 100) : 0,
        expense: previous.expense > 0 ? ((current.expense - previous.expense) / previous.expense * 100) : 0
      }
    }
  };
}

/**
 * Comparar com ano anterior
 */
export async function compareWithLastYear(userId: string) {
  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  const [current, previous] = await Promise.all([
    getMonthlyData(userId, currentMonth, currentYear),
    getMonthlyData(userId, currentMonth, currentYear - 1)
  ]);

  return {
    current,
    previous,
    change: {
      income: current.income - previous.income,
      expense: current.expense - previous.expense,
      balance: current.balance - previous.balance,
      percentage: {
        income: previous.income > 0 ? ((current.income - previous.income) / previous.income * 100) : 0,
        expense: previous.expense > 0 ? ((current.expense - previous.expense) / previous.expense * 100) : 0
      }
    }
  };
}

/**
 * Obter dados mensais
 */
async function getMonthlyData(userId: string, month: number, year: number) {
  const { startDate, endDate } = getCycleRange(month, year);

  const transactions = await prisma.transaction.findMany({
    where: {
      userId,
      createdAt: { gte: startDate, lte: endDate }
    },
    select: { type: true, amount: true }
  });

  let income = 0;
  let expense = 0;

  transactions.forEach(t => {
    if (t.type === 'INCOME') income += t.amount;
    else expense += t.amount;
  });

  return {
    month,
    year,
    income,
    expense,
    balance: income - expense,
    transactionCount: transactions.length
  };
}

/**
 * Análise de crescimento de categorias
 */
export async function getCategoryGrowth(userId: string, months: number = 6) {
  const cacheKey = `category:growth:${userId}:${months}`;
  
  return await getCached(
    cacheKey,
    async () => {
      const now = new Date();
      const categoryData: Record<string, number[]> = {};

      for (let i = months - 1; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const month = date.getMonth() + 1;
        const year = date.getFullYear();
        const { startDate, endDate } = getCycleRange(month, year);

        const transactions = await prisma.transaction.findMany({
          where: {
            userId,
            type: 'EXPENSE',
            createdAt: { gte: startDate, lte: endDate }
          },
          select: { category: true, amount: true }
        });

        transactions.forEach(t => {
          if (!categoryData[t.category]) {
            categoryData[t.category] = [];
          }
          categoryData[t.category].push(t.amount);
        });
      }

      const growth = Object.entries(categoryData).map(([category, amounts]) => {
        const total = amounts.reduce((a, b) => a + b, 0);
        const avg = total / amounts.length;
        const firstHalf = amounts.slice(0, Math.floor(amounts.length / 2)).reduce((a, b) => a + b, 0);
        const secondHalf = amounts.slice(Math.floor(amounts.length / 2)).reduce((a, b) => a + b, 0);
        const growthRate = firstHalf > 0 ? ((secondHalf - firstHalf) / firstHalf) * 100 : 0;

        return {
          category,
          total,
          average: avg,
          growthRate,
          trend: growthRate > 5 ? 'increasing' : growthRate < -5 ? 'decreasing' : 'stable'
        };
      });

      return growth.sort((a, b) => Math.abs(b.growthRate) - Math.abs(a.growthRate));
    },
    600
  );
}

