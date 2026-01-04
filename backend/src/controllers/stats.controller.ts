import { Request, Response } from 'express';
import { prisma } from '../services/finance.js';
import { getCycleRange } from '../services/date.service.js';
import { getUserStats } from '../services/gamification.js';
import { generateInsights } from '../services/ai.js';
import { getCached } from '../services/cache.service.js';
import { logContext } from '../utils/logger.js';

export const getStats = async (req: Request, res: Response) => {
    try {
        const user = (req as any).user;
        const userId = user.id;
        const isFamilyAdmin = user.familyGroup?.adminId === user.id;
        const userFilter = isFamilyAdmin ? { user: { familyGroupId: user.familyGroupId } } : { userId };

        const totalUsers = await prisma.user.count();

        // Parse query params
        const now = new Date();
        const monthParam = req.query.month ? parseInt(req.query.month as string) : now.getMonth() + 1;
        const yearParam = req.query.year ? parseInt(req.query.year as string) : now.getFullYear();

        const { startDate, endDate } = getCycleRange(monthParam, yearParam);

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Transactions stats
        const [transactionsToday, transactionsWeek, transactionsMonth] = await Promise.all([
            prisma.transaction.count({ where: { ...userFilter, createdAt: { gte: today } } }),
            prisma.transaction.count({ where: { ...userFilter, createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } } }),
            prisma.transaction.count({ where: { ...userFilter, createdAt: { gte: startDate, lte: endDate } } })
        ]);

        const periodTransactions = await prisma.transaction.findMany({
            where: { ...userFilter, createdAt: { gte: startDate, lte: endDate } },
            select: { type: true, amount: true, category: true, description: true }
        });

        let totalIncome = 0;
        let totalExpense = 0;
        const categoryTotals: Record<string, number> = {};

        periodTransactions.forEach(t => {
            if (t.type === 'INCOME') {
                totalIncome += t.amount;
            } else {
                totalExpense += t.amount;
                categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
            }
        });

        const topCategories = Object.entries(categoryTotals)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 5)
            .map(([category, total]) => ({ category, total }));

        // IDEA 2: Recurring Expenses (Intelligent detection)
        const { detectRecurringExpenses } = await import('../services/recurring.service.js');
        const recurringExpensesList = await detectRecurringExpenses(userId, 5);
        const recurringExpenses = recurringExpensesList.map(r => ({
            name: r.name,
            amount: r.amount,
            category: r.category,
            frequency: r.frequency,
            confidence: r.confidence
        }));

        // IDEA 3: Gamification & Social
        const gamification = await getUserStats(userId);
        
        let familyRanking = [];
        if (user.familyGroupId) {
            const familyUsers = await prisma.user.findMany({
                where: { familyGroupId: user.familyGroupId },
                select: { name: true, xp: true, level: true },
                orderBy: { xp: 'desc' }
            });
            familyRanking = familyUsers;
        }

        // IDEA 1: AI Insights - Usar função generateInsights com contexto completo
        let insights: string[];
        if (periodTransactions.length >= 3) {
            try {
                // Buscar metas do usuário para contexto
                const goals = await prisma.goal.findMany({
                    where: { userId },
                    select: { name: true, targetAmount: true, currentAmount: true }
                });

                insights = await generateInsights(periodTransactions, {
                    totalIncome,
                    totalExpense,
                    topCategories,
                    goals: goals.map(g => ({
                        name: g.name,
                        targetAmount: g.targetAmount,
                        currentAmount: g.currentAmount
                    }))
                });
            } catch (error) {
                console.error('Erro ao gerar insights de IA:', error);
                // Fallback para insights básicos
                insights = [
                    `Seu gasto em "${topCategories[0]?.category || 'Geral'}" representa ${((topCategories[0]?.total || 0) / (totalExpense || 1) * 100).toFixed(1)}% do seu orçamento.`,
                    totalIncome > totalExpense 
                        ? "Parabéns! Você está operando no azul este mês." 
                        : "Atenção: Suas despesas superaram suas receitas neste ciclo."
                ];
            }
        } else {
            // Insights básicos para poucas transações
            insights = [
                `Registre mais transações para receber insights personalizados!`,
                totalIncome > totalExpense 
                    ? "Parabéns! Você está operando no azul este mês." 
                    : "Atenção: Suas despesas superaram suas receitas neste ciclo."
            ];
        }

        res.json({
            users: { total: totalUsers, active: 0 },
            transactions: { today: transactionsToday, week: transactionsWeek, month: transactionsMonth },
            financials: { income: totalIncome, expense: totalExpense, balance: totalIncome - totalExpense },
            topCategories,
            recurringExpenses: recurringExpenses.slice(0, 3),
            insights,
            gamification,
            familyRanking,
            period: { month: monthParam, year: yearParam },
            user: {
                name: user.name,
                phoneNumber: user.phoneNumber,
                role: user.role,
                id: user.id,
                familyGroupId: user.familyGroupId,
                isFamilyAdmin
            }
        });
    } catch (error) {
        logContext.error(error as Error, { userId: (req as any).user?.id });
        res.status(500).json({ error: 'Erro ao buscar estatísticas' });
    }
};
