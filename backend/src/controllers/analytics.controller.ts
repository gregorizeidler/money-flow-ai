// Controller para Análises Avançadas

import { Request, Response } from 'express';
import { getMonthlyTrends, compareWithLastMonth, compareWithLastYear, getCategoryGrowth } from '../services/analytics.service.js';
import { predictMonthlyExpenses } from '../services/prediction.service.js';
import { logContext, handleError } from '../utils/errors.js';

export const getAdvancedAnalytics = async (req: Request, res: Response) => {
    const startTime = Date.now();
    try {
        const userId = (req as any).user.id;
        const months = parseInt(req.query.months as string) || 12;

        const [trends, lastMonthComparison, lastYearComparison, categoryGrowth, predictions] = await Promise.all([
            getMonthlyTrends(userId, months),
            compareWithLastMonth(userId),
            compareWithLastYear(userId),
            getCategoryGrowth(userId, 6),
            predictMonthlyExpenses(userId, 3)
        ]);

        logContext.performance('getAdvancedAnalytics', Date.now() - startTime, { userId });

        res.json({
            trends: {
                monthly: trends,
                summary: {
                    averageIncome: trends.reduce((a, b) => a + b.income, 0) / trends.length,
                    averageExpense: trends.reduce((a, b) => a + b.expense, 0) / trends.length,
                    totalBalance: trends.reduce((a, b) => a + b.balance, 0)
                }
            },
            comparison: {
                vsLastMonth: lastMonthComparison,
                vsLastYear: lastYearComparison
            },
            categories: {
                growth: categoryGrowth
            },
            predictions
        });
    } catch (error) {
        logContext.error(error as Error, { userId: (req as any).user?.id });
        const handled = handleError(error, req);
        res.status(handled.statusCode).json(handled);
    }
};

