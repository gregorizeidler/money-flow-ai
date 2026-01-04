import { Router } from 'express';
import { getGoals, createGoal, updateGoalAmount, deleteGoal } from '../controllers/goal.controller.js';
import { authenticate } from '../middlewares/auth.js';

const router = Router();

router.get('/', authenticate, getGoals);
router.post('/', authenticate, createGoal);
router.patch('/:id/amount', authenticate, updateGoalAmount);
router.delete('/:id', authenticate, deleteGoal);

export default router;

