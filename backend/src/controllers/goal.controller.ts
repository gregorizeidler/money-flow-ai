import { Request, Response } from 'express';
import { prisma } from '../services/finance.js';

export const getGoals = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).user.id;
        const goals = await prisma.goal.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' }
        });
        res.json(goals);
    } catch (error) {
        console.error('Erro ao buscar metas:', error);
        res.status(500).json({ error: 'Erro ao buscar metas' });
    }
};

export const createGoal = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).user.id;
        const { name, targetAmount, deadline, icon } = req.body;

        if (!name || !targetAmount) {
            return res.status(400).json({ error: 'Nome e valor alvo são obrigatórios' });
        }

        const goal = await prisma.goal.create({
            data: {
                userId,
                name,
                targetAmount: parseFloat(targetAmount),
                deadline: deadline ? new Date(deadline) : null,
                icon: icon || '🎯'
            }
        });

        res.status(201).json(goal);
    } catch (error) {
        console.error('Erro ao criar meta:', error);
        res.status(500).json({ error: 'Erro ao criar meta' });
    }
};

export const updateGoalAmount = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).user.id;
        const { id } = req.params;
        const { amount } = req.body;

        const goal = await prisma.goal.update({
            where: { id, userId },
            data: { currentAmount: { increment: parseFloat(amount) } }
        });

        res.json(goal);
    } catch (error) {
        console.error('Erro ao atualizar meta:', error);
        res.status(500).json({ error: 'Erro ao atualizar meta' });
    }
};

export const deleteGoal = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).user.id;
        const { id } = req.params;

        await prisma.goal.delete({
            where: { id, userId }
        });

        res.status(204).send();
    } catch (error) {
        console.error('Erro ao deletar meta:', error);
        res.status(500).json({ error: 'Erro ao deletar meta' });
    }
};

